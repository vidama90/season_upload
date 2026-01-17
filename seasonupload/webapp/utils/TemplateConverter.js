/**
 * Template Base64 Converter Utility
 * 
 * This utility helps convert Excel template files to base64 strings
 * for embedding in the TemplateService.js file
 * 
 * Usage:
 * 1. Open browser developer console
 * 2. Copy and paste this script
 * 3. Use the convertFileToBase64() function with your Excel files
 * 4. Copy the generated base64 strings to TemplateService.js
 */

window.TemplateConverter = {
    
    /**
     * Convert a File object to base64 string
     * @param {File} file - Excel file to convert
     * @returns {Promise<string>} Base64 encoded string
     */
    convertFileToBase64: function(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error("No file provided"));
                return;
            }
            
            const reader = new FileReader();
            
            reader.onload = function(e) {
                // Get base64 string (remove data:mime;base64, prefix)
                const base64 = e.target.result.split(',')[1];
                
                console.log(`\n=== BASE64 FOR ${file.name.toUpperCase()} ===`);
                console.log("Filename:", file.name);
                console.log("Size:", file.size, "bytes");
                console.log("Base64 length:", base64.length);
                console.log("\nCopy this to TemplateService.js:");
                console.log(`"${file.name.split('.')[0].toUpperCase()}": {`);
                console.log(`    filename: "${file.name}",`);
                console.log(`    content: "${base64}"`);
                console.log(`},`);
                console.log("=====================================\n");
                
                resolve(base64);
            };
            
            reader.onerror = function() {
                reject(new Error("Failed to read file"));
            };
            
            reader.readAsDataURL(file);
        });
    },
    
    /**
     * Convert multiple files at once
     * @param {FileList} files - List of files to convert
     */
    convertMultipleFiles: function(files) {
        console.log("Converting", files.length, "files...");
        
        Array.from(files).forEach((file, index) => {
            setTimeout(() => {
                this.convertFileToBase64(file)
                    .then(() => {
                        console.log(`File ${index + 1}/${files.length} converted: ${file.name}`);
                    })
                    .catch((error) => {
                        console.error(`Failed to convert ${file.name}:`, error);
                    });
            }, index * 100); // Small delay between conversions
        });
    },
    
    /**
     * Create a file input for easy file selection
     */
    createFileInput: function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '.xlsx,.xls';
        
        input.onchange = (e) => {
            this.convertMultipleFiles(e.target.files);
        };
        
        document.body.appendChild(input);
        input.click();
        document.body.removeChild(input);
    }
};

console.log(`
Template Converter Utility Loaded!

Usage:
1. TemplateConverter.createFileInput() - Opens file dialog to select Excel files
2. TemplateConverter.convertFileToBase64(file) - Convert single file
3. TemplateConverter.convertMultipleFiles(fileList) - Convert multiple files

The base64 strings will be logged to console - copy them to TemplateService.js
`);

// Auto-create file input for convenience
// TemplateConverter.createFileInput();
