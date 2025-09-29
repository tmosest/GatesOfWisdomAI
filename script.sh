for f in apps/api/src/data/personas/*.json; do
  id=$(jq -r '.id' "$f")
  dest="apps/api/src/data/corpora/${id}.txt"
  if [ ! -e "$dest" ]; then
    echo "${id} corpus stub. Replace with real text." > "$dest"
    echo "Created $dest"
  fi
done