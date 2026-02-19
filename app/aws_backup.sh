# DISABLED: Heroku-based backup script. Railway manages its own backups.
# TODO: Use Railway backup or custom pg_dump to S3 if needed.
#
# For manual backup to S3:
# pg_dump $DATABASE_URL | gzip > "$(date +%d).dump.gz"
# aws s3 cp "$(date +%d).dump.gz" "s3://codbeacon-data/" --region ap-south-1
# rm "$(date +%d).dump.gz"
echo "DISABLED: Update this script for Railway.app before using."
exit 1
