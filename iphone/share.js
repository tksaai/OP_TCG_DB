// Capacitor injects the native plugin proxies before the first document script.
if (window.Capacitor?.getPlatform() === 'ios') {
    const { Filesystem, Share } = window.Capacitor.Plugins;
    window.shareExport = async (blob, filename) => {
        const path = 'exports/' + Date.now() + '/' + filename.replace(/[\\/:]/g, '_');
        const directory = 'CACHE';
        try {
            const data = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result.split(',')[1]);
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(blob);
            });
            const { uri } = await Filesystem.writeFile({ directory, path, data, recursive: true });
            await Share.share({ files: [uri] });
        } catch (error) {
            if (!/cancel/i.test(error.message)) alert('書き出しに失敗しました。空き容量を確認してください。');
        } finally {
            await Filesystem.rmdir({ directory, path: path.slice(0, path.lastIndexOf('/')), recursive: true }).catch(() => {});
        }
    };
}
