# frozen_string_literal: true

require 'open3'

module ResponsiveWebp
  def responsive_webp_sources(path)
    site = @context.registers[:site]
    settings = site.config.fetch('imagemagick', {})
    extension = File.extname(path)
    return [] unless settings['enabled'] && settings.fetch('input_formats', []).include?(extension.downcase)

    stem = path.delete_prefix('/').delete_suffix(extension)
    settings.fetch('widths', []).filter_map do |edge|
      suffix = edge.zero? ? '' : "-#{edge}"
      candidate = "/#{stem}#{suffix}.webp"
      generated_file = site.in_dest_dir(candidate)
      next unless File.file?(generated_file)

      # The generator limits the longest edge and never upscales.
      width, status = Open3.capture2('identify', '-ping', '-format', '%w', "#{generated_file}[0]")
      next unless status.success? && width.to_i.positive?

      { 'path' => candidate, 'width' => width.to_i }
    end.uniq { |source| source['width'] }.sort_by { |source| source['width'] }
  end
end

Liquid::Template.register_filter(ResponsiveWebp)
