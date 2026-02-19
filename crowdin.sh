echo "WARNING: Update crowdin.yml with your own project credentials first"; exit 1
crowdin push
crowdin pre-translate  --method=mt --engine-id=273294
crowdin pull
