document.getElementById("backBtn").addEventListener('click', async () => {
    instru.save(document.getElementById("sequencer-title").innerText);

    history.back();
});