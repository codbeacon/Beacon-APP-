forward_env_vars = [
  'APP_HOST', 'SUPPORT_EMAIL',
  'SENTRY_REACT_DSN', 'WHATSAPP_APPROVERS_EMAIL_LIST'
]

forward_env_vars.each do |key|
  Webpacker::Compiler.env[key] = ENV[key]
end

# WEBPACKER_DEV_SERVER_HOST is added for heroku specific
# Webpacker::Compiler.env['WEBPACKER_DEV_SERVER_HOST'] = ENV['APP_HOST']
