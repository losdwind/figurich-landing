// Hugging Face's downloads field covers the last 30 days, not unique users.
const downloadLabel = document.querySelector('[data-model-downloads]');

if (downloadLabel) {
  fetch('https://huggingface.co/api/models?author=UnimeType&search=Transliteration', {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })
    .then(response => {
      if (!response.ok) throw new Error('Downloads unavailable');
      return response.json();
    })
    .then(models => {
      const repositories = [
        'UnimeType/Transliteration-2.0-4B',
        'UnimeType/Transliteration-2.0-4B-Safetensors',
        'UnimeType/Transliteration-2.0-4B-GGUF',
        'UnimeType/Transliteration-2.0-0.8B',
        'UnimeType/Transliteration-2.0-0.8B-Safetensors',
        'UnimeType/Transliteration-2.0-0.8B-GGUF',
        'UnimeType/Transliteration-4B',
        'UnimeType/Transliteration-4B-Safetensors',
        'UnimeType/Transliteration-4B-GGUF',
      ];
      const counts = repositories.map(id => models.find(model => model.id === id)?.downloads);
      if (!counts.every(count => Number.isSafeInteger(count) && count >= 0)) return;
      const total = counts.reduce((sum, count) => sum + count, 0);
      if (Number.isSafeInteger(total)) {
        downloadLabel.textContent = total.toLocaleString('en-US');
        const link = downloadLabel.closest('a');
        link.title = `${downloadLabel.textContent} downloads on Hugging Face in the last 30 days, across MLX, GGUF and Safetensors`;
        link.setAttribute('aria-label', link.title);
      }
    })
    .catch(() => {
      // Keep the source link when the API is unavailable or its data is invalid.
    });
}
