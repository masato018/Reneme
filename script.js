document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const processBtn = document.getElementById('process-btn');
    const statusArea = document.getElementById('status-area');
    
    let filesToProcess = [];

    // Drag and drop handlers
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    function handleFiles(files) {
        if (files.length === 0) return;
        
        filesToProcess = Array.from(files);
        const totalSize = filesToProcess.reduce((acc, file) => acc + file.size, 0);
        const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
        
        statusArea.innerHTML = `${filesToProcess.length} ファイルを選択中 (${totalSizeMB} MB)`;
        processBtn.disabled = false;
    }

    processBtn.addEventListener('click', async () => {
        if (filesToProcess.length === 0) return;

        processBtn.disabled = true;
        processBtn.innerText = '処理中...';
        statusArea.innerText = 'ZIPを作成中...';

        const zip = new JSZip();

        // Process files
        filesToProcess.forEach(file => {
            // Get filename and extension
            const lastDotIndex = file.name.lastIndexOf('.');
            let name = file.name;
            let ext = '';
            
            if (lastDotIndex !== -1) {
                name = file.name.substring(0, lastDotIndex);
                ext = file.name.substring(lastDotIndex);
            }
            
            // Append suffix
            const newName = `${name}_MAI適応${ext}`;
            
            // Add to zip
            zip.file(newName, file);
        });

        statusArea.innerText = '圧縮中... (ファイルサイズによっては時間がかかります)';

        try {
            // Generate ZIP
            const content = await zip.generateAsync({
                type: 'blob', 
                compression: 'DEFLATE',
                compressionOptions: { level: 5 } // Balanced compression
            }, (metadata) => {
                statusArea.innerText = `圧縮率: ${metadata.percent.toFixed(0)}%`;
            });

            // Save file
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            saveAs(content, `MAI_Files_${timestamp}.zip`);
            
            statusArea.innerText = 'ダウンロードを開始しました。続けて行う場合はリロードしてください。';
            processBtn.innerText = '完了';
            
        } catch (error) {
            console.error(error);
            statusArea.innerText = 'エラー: ' + error.message;
            processBtn.disabled = false;
            processBtn.innerText = '再試行';
        }
    });
});
