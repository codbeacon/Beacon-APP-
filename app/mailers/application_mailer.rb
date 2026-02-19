class ApplicationMailer < ActionMailer::Base
  default from: ENV.fetch('SUPPORT_EMAIL', 'codbeacon@gmail.com')
  layout 'mailer'
end
