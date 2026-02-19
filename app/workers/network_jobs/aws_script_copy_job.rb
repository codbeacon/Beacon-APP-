require 'aws-sdk-s3'
require 'open-uri'

module NetworkJobs
    class AwsScriptCopyJob < ApplicationJob  

        def perform
            s3_bucket = 'codbeacon-scripts'

            s3_client = Aws::S3::Client.new(region: 'ap-south-1', access_key_id: ENV['AWS_SQS_ACCESS_KEY'], secret_access_key: ENV['AWS_SQS_ACCESS_SECRET']) 

            script_js_file = JSON.parse(File.read(Rails.root.join('public', 'packs', 'manifest.json')))["script_react.js"].split('/').last
            #File.read(Rails.root.join('public', 'packs', 'js',script_js_file))
            # upload the file to S3
            File.open(Rails.root.join('public', 'packs', 'js',script_js_file), 'rb') do |file|
                s3_client.put_object(
                acl: 'public-read',
                body: file,
                bucket: s3_bucket,
                key: 'script.js',
                content_type: 'text/javascript' # set the content type to 'text/javascript' or an appropriate value
                )
            end
        end
    end
end