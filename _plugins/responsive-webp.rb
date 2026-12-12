# frozen_string_literal: true

require 'fileutils'
require 'open3'

module ResponsiveWebp
  PREVIEWS = 'assets/img/publication_preview/'

  # Only shrink static WebP paper previews. Processing every WebP in assets/img
  # would also transcode animated simulations at each configured width.
  class PreviewGenerator < Jekyll::Generator
    def generate(site)
      settings = site.config.fetch('imagemagick', {})
      return unless settings['enabled'] && site.config['enable_publication_thumbnails']

      # Cover the 220px desktop column at double pixel density when possible.
      widths = settings.fetch('widths').select(&:positive?)
      edge = widths.find { |width| width >= 440 } || widths.last
      return unless edge
      Dir.glob(site.in_source_dir(PREVIEWS, '*.webp')).each do |source|
        filename = "#{File.basename(source, '.webp')}-#{edge}.webp"
        target = site.in_dest_dir(PREVIEWS, filename)
        unless File.file?(target) && File.mtime(target) > File.mtime(source)
          FileUtils.mkdir_p(File.dirname(target))
          log, status = Open3.capture2e('convert', "#{source}[0]", '-thumbnail', "#{edge}x#{edge}>", '-quality', '90', target)
          raise "Failed to generate #{filename}: #{log}" unless status.success?
        end
        site.static_files << JekyllImagemagick::ImageFile.new(site, site.dest, PREVIEWS, filename)
      end
    end
  end

  def responsive_webp_sources(path)
    site = @context.registers[:site]
    settings = site.config.fetch('imagemagick', {})
    extension = File.extname(path)
    preview = extension == '.webp' && path.delete_prefix('/').start_with?(PREVIEWS)
    return [] unless settings['enabled'] && (preview || settings.fetch('input_formats', []).include?(extension.downcase))

    stem = path.delete_prefix('/').delete_suffix(extension)
    candidates = settings.fetch('widths', []).filter_map do |edge|
      suffix = edge.zero? ? '' : "-#{edge}"
      candidate = "/#{stem}#{suffix}.webp"
      candidate if File.file?(site.in_dest_dir(candidate))
    end
    return [] if candidates.empty?

    # The generator limits the longest edge and never upscales. Read the actual
    # sizes in one call, including the height needed to reserve space before load.
    files = candidates.map { |path| "#{site.in_dest_dir(path)}[0]" }
    output, status = Open3.capture2('identify', '-ping', '-format', "%w %h\n", *files)
    dimensions = output.lines
    return [] unless status.success? && dimensions.size == candidates.size

    candidates.zip(dimensions).filter_map do |candidate, size|
      width, height = size.split.map(&:to_i)
      next unless width&.positive? && height&.positive?

      { 'path' => candidate, 'width' => width, 'height' => height }
    end.uniq { |source| source['width'] }.sort_by { |source| source['width'] }
  end
end

Liquid::Template.register_filter(ResponsiveWebp)
