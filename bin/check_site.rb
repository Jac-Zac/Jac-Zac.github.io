# frozen_string_literal: true

# Run on the finished Jekyll build. No server or external requests required.
require 'json'
require 'nokogiri'
require 'uri'

Dir.chdir(ARGV.fetch(0, '_site'))
pages = Dir.glob('**/*.html').to_h { |file| [file, Nokogiri::HTML5(File.read(file))] }
abort 'Missing index.html' unless pages.key?('index.html')

errors = []
anchors = pages.transform_values { |doc| doc.css('[id], a[name]').flat_map { |el| [el['id'], el['name']] }.compact }
pages.each do |file, doc|
  doc.css('[id]').map { |el| el['id'] }.tally.each do |id, count|
    errors << "#{file} has duplicate id #{id}" if count > 1
  end

  doc.css('script[type="application/ld+json"]').each do |script|
    JSON.parse(script.content)
  rescue JSON::ParserError => e
    errors << "#{file} has invalid JSON-LD (#{e.message})"
  end

  doc.css('img').each do |image|
    errors << "#{file} is missing alt on #{image['src']}" unless image.key?('alt')
    next unless image['src']&.start_with?('/')
    next if %w[width height].all? { |key| image[key].to_i.positive? }

    errors << "#{file} is missing image dimensions on #{image['src']}"
  end

  urls = doc.xpath('//@href | //@src | //@poster').map(&:value)
  doc.css('[srcset]').each do |node|
    next if node['srcset'].start_with?('data:')

    urls.concat(node['srcset'].split(',').map { |source| source.split.first })
  end

  urls.compact.uniq.each do |url|
    next if url.match?(%r{\A([a-z][\w+.-]*:|//)}i)

    uri = URI.join("https://site.invalid/#{file}", url)
    target = URI::DEFAULT_PARSER.unescape(uri.path).delete_prefix('/')
    target += 'index.html' if uri.path.end_with?('/')
    unless File.file?(target)
      errors << "#{file} links to missing file #{url}"
      next
    end
    next if uri.fragment.to_s.empty? || !anchors.key?(target)

    fragment = URI::DEFAULT_PARSER.unescape(uri.fragment)
    errors << "#{file} links to missing anchor #{url}" unless anchors[target].include?(fragment)
  rescue URI::InvalidURIError => e
    errors << "#{file} has invalid URL #{url} (#{e.message})"
  end
end

abort errors.join("\n") unless errors.empty?
puts "Checked local links, images and structured data on #{pages.size} pages."
