// Inserted inside the existing app closure to reuse its validated snapshot format.
function setupLocalFiles() {
    const input = document.getElementById('restore-file');
    document.getElementById('backup').onclick = async () => {
        try {
            const snapshot = await buildGoogleDriveSyncSnapshot();
            const blob = new Blob([JSON.stringify(snapshot)], { type: 'application/json' });
            downloadBlob(blob, 'OP-TCG-DB-' + formatLocalDateStamp() + '.json');
        } catch (error) {
            showMessageToast(error.message, 'error');
        }
    };
    document.getElementById('restore').onclick = () => input.click();
    input.onchange = async () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        try {
            if (file.size > 32 * 1024 * 1024) throw new Error('32MB以下のファイルを選択してください。');
            await replaceLocalDataFromGoogleDrive(JSON.parse(await file.text()));
        } catch (error) {
            showMessageToast('復元できません。バックアップファイルを確認してください。', 'error');
        }
    };
}
