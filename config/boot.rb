ENV['BUNDLE_GEMFILE'] ||= File.expand_path('../Gemfile', __dir__)

require 'bundler/setup' # Set up gems listed in the Gemfile.
require 'logger' # Fix for Rails 6 + Ruby 3.1: ActiveSupport::LoggerThreadSafeLevel::Logger (NameError)
require 'yaml'
module YAML
  class << self
    def load_file(filepath, **kwargs)
      kwargs[:aliases] = true
      Psych.unsafe_load_file(filepath, **kwargs)
    rescue ArgumentError
      Psych.unsafe_load_file(filepath)
    end
  end
end
module Psych
  class << self
    def safe_load(yaml, **kwargs)
      kwargs[:aliases] = true
      unsafe_load(yaml, **kwargs)
    rescue ArgumentError
      unsafe_load(yaml)
    end
    def load_file(filepath, **kwargs)
      kwargs[:aliases] = true
      unsafe_load_file(filepath, **kwargs)
    rescue ArgumentError
      unsafe_load_file(filepath)
    end
  end
end
# require 'bootsnap/setup' # Speed up boot time by caching expensive operations.
