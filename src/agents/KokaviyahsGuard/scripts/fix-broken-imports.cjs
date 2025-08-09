const fs = require('fs');
const path = require('path');

// Function to fix broken import statements
function fixBrokenImports(content, filePath) {
    let modified = content;
    
    // Fix pattern: import { '../../core/MasterOrchestrator';
    // This should be: import { SystemLayer } from '../../core/MasterOrchestrator';
    modified = modified.replace(/import\s*{\s*'[^']+';/g, (match) => {
        // Extract the path from the broken import
        const pathMatch = match.match(/'([^']+)'/);
        if (pathMatch && pathMatch[1]) {
            const importPath = pathMatch[1];
            // For MasterOrchestrator imports, we know it should import SystemLayer
            if (importPath.includes('MasterOrchestrator')) {
                return `import { SystemLayer } from '${importPath}';`;
            }
        }
        return match;
    });
    
    // Fix broken imports that have missing closing braces
    modified = modified.replace(/import\s*{\s*([^}]+)\s*from\s*['"]([^'"]+)['"]/g, (match, imports, path) => {
        // Ensure the import statement is properly formatted
        const cleanImports = imports.trim();
        if (!cleanImports.endsWith('}')) {
            return `import { ${cleanImports} } from '${path}'`;
        }
        return match;
    });
    
    // Fix imports that have SystemLayer in the wrong place
    // First, collect all imports from BaseAgent
    const baseAgentImportMatch = modified.match(/import\s*{\s*([^}]+)\s*}\s*from\s*['"][^'"]*BaseAgent['"]/);
    if (baseAgentImportMatch) {
        const imports = baseAgentImportMatch[1].split(',').map(i => i.trim()).filter(i => i);
        
        // Ensure SystemLayer is included
        if (!imports.includes('SystemLayer')) {
            imports.push('SystemLayer');
        }
        
        // Remove duplicates
        const uniqueImports = [...new Set(imports)];
        
        // Replace the import
        modified = modified.replace(
            /import\s*{\s*[^}]+\s*}\s*from\s*['"][^'"]*BaseAgent['"]/,
            `import { ${uniqueImports.join(', ')} } from '../core/BaseAgent'`
        );
    }
    
    // Remove any standalone import statements that just have a path
    modified = modified.replace(/import\s*{\s*}\s*from\s*['"][^'"]+['"];?\s*\n/g, '');
    
    return modified;
}

// Function to check if file has broken imports
function hasBrokenImports(content) {
    // Check for various broken import patterns
    return content.includes("import { '") ||
           content.includes('import { "') ||
           /import\s*{\s*[^}]*\s*from\s*['"][^'"]+['"]/.test(content) ||
           /import\s*{\s*}\s*from/.test(content);
}

// Main processing function
async function processFile(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const originalContent = content;
        
        if (hasBrokenImports(content)) {
            content = fixBrokenImports(content, filePath);
            
            // Only write if content changed
            if (content !== originalContent) {
                fs.writeFileSync(filePath, content, 'utf8');
                return true;
            }
        }
        
        return false;
    } catch (error) {
        console.error(`Error processing ${filePath}:`, error.message);
        return false;
    }
}

// Get all TypeScript files
function getAllTypeScriptFiles(dir) {
    const files = [];
    
    function traverse(currentDir) {
        const entries = fs.readdirSync(currentDir, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(currentDir, entry.name);
            
            if (entry.isDirectory() && !entry.name.includes('node_modules')) {
                traverse(fullPath);
            } else if (entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
                files.push(fullPath);
            }
        }
    }
    
    traverse(dir);
    return files;
}

// Main execution
async function main() {
    console.log('Starting broken import fixes...\n');
    
    const agentsDir = path.join(__dirname, '..');
    const files = getAllTypeScriptFiles(agentsDir);
    
    let fixedCount = 0;
    
    for (const file of files) {
        if (await processFile(file)) {
            console.log(`✓ Fixed imports in ${path.relative(agentsDir, file)}`);
            fixedCount++;
        }
    }
    
    console.log(`\nFixed ${fixedCount} files with broken imports.`);
}

main().catch(console.error);