const fs = require('fs');
const path = require('path');

// Function to determine the correct relative path to core/BaseAgent
function getCorrectBaseAgentPath(filePath) {
    const agentsDir = path.join(__dirname, '..');
    const relativePath = path.relative(agentsDir, filePath);
    const depth = relativePath.split(path.sep).length - 1;
    
    if (depth === 0) {
        // Files directly in agents folder
        return './core/BaseAgent';
    } else if (depth === 1) {
        // Files in subdirectories like agents/appeals, agents/audit, etc.
        return '../core/BaseAgent';
    } else if (depth === 2) {
        // Files in deeper subdirectories
        return '../../core/BaseAgent';
    }
    
    // Default for even deeper nesting
    return '../'.repeat(depth) + 'core/BaseAgent';
}

// Function to fix import paths and SystemLayer imports
function fixImports(content, filePath) {
    let modified = content;
    
    // Get the correct path to BaseAgent for this file
    const correctPath = getCorrectBaseAgentPath(filePath);
    
    // Fix BaseAgent import paths
    // Match various import patterns and fix the path
    modified = modified.replace(
        /import\s*{\s*([^}]+)\s*}\s*from\s*['"](?:\.\.\/)*core\/BaseAgent['"]/g,
        `import { $1 } from '${correctPath}'`
    );
    
    // Remove duplicate SystemLayer imports from MasterOrchestrator
    modified = modified.replace(
        /import\s*{\s*SystemLayer\s*}\s*from\s*['"](?:\.\.\/)*core\/MasterOrchestrator['"];?\s*\n/g,
        ''
    );
    
    // Ensure SystemLayer is in the BaseAgent import if the file uses it
    if (modified.includes('SystemLayer') && !modified.includes('SystemLayer } from')) {
        modified = modified.replace(
            new RegExp(`import\\s*{\\s*([^}]+)\\s*}\\s*from\\s*['"]${correctPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`),
            (match, imports) => {
                const importList = imports.split(',').map(i => i.trim()).filter(i => i);
                if (!importList.includes('SystemLayer')) {
                    importList.push('SystemLayer');
                }
                return `import { ${importList.join(', ')} } from '${correctPath}'`;
            }
        );
    }
    
    // Fix any remaining broken import statements
    modified = modified.replace(/import\s*{\s*}\s*from\s*['"][^'"]+['"];?\s*\n/g, '');
    
    // Special handling for specific file types
    if (filePath.includes('MasterOrchestrator.ts')) {
        // Add SystemLayer import to MasterOrchestrator
        if (!modified.includes('import { SystemLayer }') && modified.includes('SystemLayer')) {
            // Find the imports from ./BaseAgent
            const baseAgentImportMatch = modified.match(/import\s*{\s*([^}]+)\s*}\s*from\s*['"]\.\/BaseAgent['"]/);
            if (baseAgentImportMatch) {
                const imports = baseAgentImportMatch[1].split(',').map(i => i.trim()).filter(i => i);
                if (!imports.includes('SystemLayer')) {
                    imports.push('SystemLayer');
                }
                modified = modified.replace(
                    /import\s*{\s*[^}]+\s*}\s*from\s*['"]\.\/BaseAgent['"]/,
                    `import { ${imports.join(', ')} } from './BaseAgent'`
                );
            }
        }
    }
    
    // Fix method calls that were incorrectly changed
    modified = modified.replace(/this\.(identify\w+|get\w+)\(/g, (match, methodName) => {
        // Check if this is a valid method call that should exist on the agent
        if (methodName.startsWith('identify') || methodName === 'getConfig' || methodName === 'getStatus') {
            return match; // Keep it as is
        }
        return match;
    });
    
    // Fix processed property in IAgentMessage
    modified = modified.replace(/processed:\s*true,?\s*\n/g, '');
    
    return modified;
}

// Function to add missing methods to agent classes
function addMissingMethods(content, filePath) {
    let modified = content;
    
    // Check if this is an agent file that extends BaseAgent
    if (!modified.includes('extends BaseAgent')) {
        return modified;
    }
    
    // Check if getConfig method is missing
    if (!modified.includes('getConfig()') && modified.includes('export class')) {
        const classMatch = modified.match(/export\s+class\s+(\w+)\s+extends\s+BaseAgent/);
        if (classMatch) {
            const className = classMatch[1];
            
            // Find the end of the class
            const classEndMatch = modified.match(/export\s+class\s+\w+[\s\S]+?^}/m);
            if (classEndMatch) {
                const insertPos = classEndMatch.index + classEndMatch[0].length - 1;
                
                const methodsToAdd = `
    /**
     * Get agent configuration
     */
    public getConfig(): AgentConfig {
        return this.context.config;
    }

    /**
     * Get agent status
     */
    public getStatus(): string {
        return this.context.config.status;
    }
`;
                
                modified = modified.slice(0, insertPos) + methodsToAdd + '\n' + modified.slice(insertPos);
            }
        }
    }
    
    return modified;
}

// Main processing function
async function processFile(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const originalContent = content;
        
        // Apply fixes
        content = fixImports(content, filePath);
        content = addMissingMethods(content, filePath);
        
        // Only write if content changed
        if (content !== originalContent) {
            fs.writeFileSync(filePath, content, 'utf8');
            return true;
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
    console.log('Starting comprehensive import path fixes...\n');
    
    const agentsDir = path.join(__dirname, '..');
    const files = getAllTypeScriptFiles(agentsDir);
    
    let fixedCount = 0;
    
    for (const file of files) {
        if (await processFile(file)) {
            console.log(`✓ Fixed ${path.relative(agentsDir, file)}`);
            fixedCount++;
        }
    }
    
    console.log(`\nFixed ${fixedCount} files.`);
    
    // Also fix the useKokaviyahsGuard hook
    const hookPath = path.join(__dirname, '..', '..', '..', 'hooks', 'useKokaviyahsGuard.ts');
    if (fs.existsSync(hookPath)) {
        let content = fs.readFileSync(hookPath, 'utf8');
        // Fix MessagePriority.MEDIUM to MessagePriority.NORMAL
        content = content.replace(/MessagePriority\.MEDIUM/g, 'MessagePriority.NORMAL');
        fs.writeFileSync(hookPath, content, 'utf8');
        console.log('✓ Fixed useKokaviyahsGuard.ts MessagePriority reference');
    }
}

main().catch(console.error);