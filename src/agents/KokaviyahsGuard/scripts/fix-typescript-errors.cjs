const fs = require('fs');
const path = require('path');

// Function to fix SystemLayer imports and duplicate imports
function fixSystemLayerImports(content, filePath) {
    let modified = content;
    
    // Remove duplicate SystemLayer imports
    const duplicateSystemLayerPattern = /import\s*{\s*([^}]*)\s*}\s*from\s*['"]\.\.\/[^'"]+['"];\s*\n\s*enum\s+SystemLayer\s*{[^}]+}/g;
    modified = modified.replace(duplicateSystemLayerPattern, (match, imports) => {
        return `import { ${imports} } from '../core/BaseAgent';`;
    });
    
    // Fix imports that have SystemLayer in multiple places
    const multipleSystemLayerPattern = /import\s*{\s*([^}]*SystemLayer[^}]*)\s*}\s*from\s*['"][^'"]+BaseAgent['"];\s*\nimport\s*{\s*([^}]*SystemLayer[^}]*)\s*}\s*from/g;
    modified = modified.replace(multipleSystemLayerPattern, (match, imports1, imports2) => {
        // Combine imports and remove duplicates
        const allImports = [...new Set([...imports1.split(','), ...imports2.split(',')]
            .map(i => i.trim())
            .filter(i => i && i !== 'SystemLayer'))]
            .join(', ');
        return `import { ${allImports}, SystemLayer } from '../core/BaseAgent';\nimport {`;
    });
    
    // Remove standalone SystemLayer enum definitions
    modified = modified.replace(/enum\s+SystemLayer\s*{[^}]+}\s*\n/g, '');
    
    // Fix imports that try to import SystemLayer from types.ts
    modified = modified.replace(/import\s*{\s*([^}]*),?\s*SystemLayer\s*,?([^}]*)\s*}\s*from\s*['"]\.\/types['"]/g, (match, before, after) => {
        const imports = [before, after].filter(i => i && i.trim()).join(', ');
        return imports ? `import { ${imports} } from './types'` : '';
    });
    
    return modified;
}

// Function to fix AgentConfig method calls
function fixAgentConfigMethodCalls(content) {
    let modified = content;
    
    // Fix patterns like this.context.config.identifyXXX()
    const configMethodPattern = /this\.context\.config\.(identify\w+|get\w+)\(/g;
    modified = modified.replace(configMethodPattern, 'this.$1(');
    
    // Fix patterns like config.identifyXXX()
    const directConfigMethodPattern = /(?<!this\.)config\.(identify\w+|get\w+)\(/g;
    modified = modified.replace(directConfigMethodPattern, 'this.$1(');
    
    return modified;
}

// Function to fix AgentMessage type references
function fixAgentMessageTypes(content) {
    let modified = content;
    
    // Replace AgentMessage with IAgentMessage
    modified = modified.replace(/(?<![I])AgentMessage(?!\.)/g, 'IAgentMessage');
    
    return modified;
}

// Function to add missing abstract method implementations
function addMissingAbstractMethods(content, className) {
    let modified = content;
    
    // Check if onInitialize is missing
    if (!modified.includes('protected async onInitialize()') && 
        !modified.includes('protected onInitialize()') &&
        modified.includes('extends BaseAgent')) {
        
        // Find the constructor closing brace
        const constructorEnd = modified.lastIndexOf('}', modified.indexOf('constructor'));
        if (constructorEnd > -1) {
            const insertion = `

    protected async onInitialize(): Promise<void> {
        // Agent-specific initialization
        this.log('info', \`\${this.context.config.name} initializing...\`);
    }

    protected async onProcess(request: any): Promise<any> {
        // Main processing logic
        return request;
    }

    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Basic validation - override in specific agents
        return { isValid: true };
    }

    protected calculateConfidence(result: any): number {
        // Default confidence calculation
        return result?.success ? 85 : 0;
    }`;
            
            // Find the right place to insert (after constructor)
            const insertPos = modified.indexOf('\n', constructorEnd) + 1;
            modified = modified.slice(0, insertPos) + insertion + modified.slice(insertPos);
        }
    }
    
    return modified;
}

// Function to fix MessagePriority references
function fixMessagePriorityReferences(content) {
    let modified = content;
    
    // Fix MessagePriority.MEDIUM references (should be NORMAL)
    modified = modified.replace(/MessagePriority\.MEDIUM/g, 'MessagePriority.NORMAL');
    
    return modified;
}

// Function to fix AgentStatus enum values
function fixAgentStatusValues(content) {
    let modified = content;
    
    // Fix AgentStatus enum value mismatches
    modified = modified.replace(/AgentStatus\.INITIALIZING\s*=\s*['"]INITIALIZING['"]/g, 'AgentStatus.INITIALIZING = "initializing"');
    
    return modified;
}

// Main processing function
async function processFile(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const originalContent = content;
        
        // Apply all fixes
        content = fixSystemLayerImports(content, filePath);
        content = fixAgentConfigMethodCalls(content);
        content = fixAgentMessageTypes(content);
        content = fixMessagePriorityReferences(content);
        content = fixAgentStatusValues(content);
        
        // Add missing abstract methods for agent files
        if (filePath.includes('/agents/') && content.includes('extends BaseAgent')) {
            const className = path.basename(filePath, '.ts');
            content = addMissingAbstractMethods(content, className);
        }
        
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
    console.log('Starting TypeScript error fixes...\n');
    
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
    
    // Also fix the MasterOrchestrator SystemLayer import
    const orchestratorPath = path.join(agentsDir, 'core', 'MasterOrchestrator.ts');
    if (fs.existsSync(orchestratorPath)) {
        let content = fs.readFileSync(orchestratorPath, 'utf8');
        // Remove SystemLayer from types import and add it to BaseAgent import
        content = content.replace(
            /import\s*{\s*([^}]*),?\s*SystemLayer\s*,?([^}]*)\s*}\s*from\s*['"]\.\/types['"]/g,
            (match, before, after) => {
                const imports = [before, after].filter(i => i && i.trim()).join(', ');
                return imports ? `import { ${imports} } from './types'` : '';
            }
        );
        
        // Ensure SystemLayer is imported from BaseAgent
        if (!content.includes('SystemLayer') || !content.includes('from \'./BaseAgent\'')) {
            content = content.replace(
                /import\s*{\s*([^}]+)\s*}\s*from\s*['"]\.\/BaseAgent['"]/,
                'import { $1, SystemLayer } from \'./BaseAgent\''
            );
        }
        
        fs.writeFileSync(orchestratorPath, content, 'utf8');
        console.log('✓ Fixed MasterOrchestrator SystemLayer import');
    }
}

main().catch(console.error);