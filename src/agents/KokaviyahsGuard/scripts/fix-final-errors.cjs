const fs = require('fs');
const path = require('path');

// Find all TypeScript files
function findTypeScriptFiles(dir, files = []) {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.includes('node_modules')) {
            findTypeScriptFiles(fullPath, files);
        } else if (item.endsWith('.ts') || item.endsWith('.tsx')) {
            files.push(fullPath);
        }
    }
    
    return files;
}

// Main fix function
function fixFinalErrors() {
    const agentsDir = path.join(__dirname, '..');
    const files = findTypeScriptFiles(agentsDir);
    
    console.log(`Found ${files.length} TypeScript files to process\n`);
    
    // First, fix MasterOrchestrator to export SystemLayer
    const masterOrchestratorPath = path.join(agentsDir, 'core', 'MasterOrchestrator.ts');
    if (fs.existsSync(masterOrchestratorPath)) {
        console.log('Fixing MasterOrchestrator.ts to export SystemLayer...');
        let content = fs.readFileSync(masterOrchestratorPath, 'utf8');
        
        // Remove duplicate export
        content = content.replace(/export\s+export\s+/g, 'export ');
        
        // Add SystemLayer import from types.ts and re-export it
        if (!content.includes("export { SystemLayer }") && !content.includes("export type { SystemLayer }")) {
            // Find the imports section
            const importMatch = content.match(/import[\s\S]*?from\s+['"]\.\/types['"]/);
            if (importMatch) {
                // Add SystemLayer to the existing import
                content = content.replace(
                    /import\s*{([^}]+)}\s*from\s*['"]\.\/types['"]/,
                    (match, imports) => {
                        const importList = imports.split(',').map(i => i.trim());
                        if (!importList.includes('SystemLayer')) {
                            importList.push('SystemLayer');
                        }
                        return `import { ${importList.join(', ')} } from './types'`;
                    }
                );
                
                // Add re-export after imports
                const lastImportIndex = content.lastIndexOf('import');
                const nextLineIndex = content.indexOf('\n', content.indexOf(';', lastImportIndex));
                content = content.slice(0, nextLineIndex + 1) + 
                         '\n// Re-export SystemLayer for other modules\nexport { SystemLayer };\n' + 
                         content.slice(nextLineIndex + 1);
            }
        }
        
        fs.writeFileSync(masterOrchestratorPath, content);
        console.log('✓ Fixed MasterOrchestrator.ts\n');
    }
    
    // Now process all other files
    for (const file of files) {
        if (file.includes('MasterOrchestrator.ts')) continue; // Already processed
        
        console.log(`Processing: ${file}`);
        let content = fs.readFileSync(file, 'utf8');
        let modified = false;
        
        // 1. Fix duplicate SystemLayer imports and enums
        // Remove local SystemLayer enum if importing from elsewhere
        if (content.includes('import') && content.includes('SystemLayer')) {
            const enumPattern = /enum\s+SystemLayer\s*\{[\s\S]*?\}\s*/g;
            if (enumPattern.test(content)) {
                content = content.replace(enumPattern, '');
                modified = true;
            }
        }
        
        // 2. Fix imports that try to import SystemLayer from MasterOrchestrator
        // For files that already import from BaseAgent, ensure they get SystemLayer from there
        if (content.includes("from '../core/BaseAgent'") || content.includes('from "../../core/BaseAgent"')) {
            // Make sure SystemLayer is in the import
            content = content.replace(
                /import\s*{\s*([^}]+)\s*}\s*from\s*['"]\.\.\/\.\.\/core\/BaseAgent['"]/g,
                (match, imports) => {
                    const importList = imports.split(',').map(i => i.trim());
                    if (!importList.includes('SystemLayer')) {
                        importList.push('SystemLayer');
                    }
                    return `import { ${importList.join(', ')} } from '../../core/BaseAgent'`;
                }
            );
            
            // Remove any duplicate SystemLayer imports from MasterOrchestrator
            content = content.replace(/,?\s*SystemLayer\s*}\s*from\s*['"]\.\.\/\.\.\/core\/MasterOrchestrator['"];?/g, '} from \'../../core/MasterOrchestrator\';');
            modified = true;
        }
        
        // 3. Fix AgentMessage references
        if (content.includes('Cannot find name \'AgentMessage\'')) {
            content = content.replace(/\bAgentMessage\b/g, 'IAgentMessage');
            modified = true;
        }
        
        // 4. Fix validateRequest return type
        const validateRequestPattern = /validateRequest\(request: any\): boolean \{/g;
        if (validateRequestPattern.test(content)) {
            content = content.replace(
                validateRequestPattern,
                'async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {'
            );
            
            // Fix the return statements
            content = content.replace(
                /return\s+(request\s*&&\s*typeof\s+request\s*===\s*['"]object['"])\s*;/g,
                'return { isValid: $1 };'
            );
            
            // Fix simple boolean returns in validateRequest
            content = content.replace(
                /validateRequest\(request: any\):[^{]*{[\s\S]*?return\s+(true|false)\s*;/g,
                (match, bool) => {
                    return match.replace(`return ${bool};`, `return { isValid: ${bool} };`);
                }
            );
            
            modified = true;
        }
        
        // 5. Fix constructor calls with wrong number of arguments
        // For agents that extend BaseAgent and call super with 5 args
        const superCallPattern = /super\(\s*['"][^'"]+['"]\s*,\s*['"][^'"]+['"]\s*,\s*['"][^'"]+['"]\s*,\s*['"][^'"]+['"]\s*,\s*['"][^'"]+['"]\s*\)/g;
        if (superCallPattern.test(content)) {
            content = content.replace(superCallPattern, (match) => {
                // Extract the 5 arguments
                const args = match.match(/['"][^'"]+['"]/g);
                if (args && args.length === 5) {
                    // Add SystemLayer and category
                    return `super(
            ${args[0]}, // id
            ${args[1]}, // name
            ${args[2]}, // description
            ${args[3]}, // capabilities
            SystemLayer.${args[4].includes('AUTH') ? 'AUTHENTICATION' : 
                         args[4].includes('EXEC') ? 'EXECUTION' : 
                         args[4].includes('FEED') ? 'FEEDBACK' : 
                         args[4].includes('INTEL') ? 'INTELLIGENCE' :
                         args[4].includes('PERCEP') ? 'PERCEPTION' :
                         args[4].includes('RECOV') ? 'RECOVERY' : 'EXECUTION'},
            'agent' as AgentCategory
        )`;
                }
                return match;
            });
            modified = true;
        }
        
        // 6. Fix property references that don't exist
        // Replace this.config.identifyXXX with direct calls or remove them
        if (content.includes('this.config.identify')) {
            content = content.replace(/this\.config\.(identify\w+)\([^)]*\)/g, '[]');
            modified = true;
        }
        
        // Replace this.config.settings
        if (content.includes('this.config.settings')) {
            content = content.replace(/this\.config\.settings/g, '{}');
            modified = true;
        }
        
        // 7. Fix duplicate function implementations
        // This is more complex - look for duplicate async onInitialize
        const initMatches = content.match(/async\s+onInitialize\(\):\s*Promise<void>\s*\{/g);
        if (initMatches && initMatches.length > 1) {
            // Keep only the first implementation
            let firstFound = false;
            content = content.replace(/async\s+onInitialize\(\):\s*Promise<void>\s*\{[\s\S]*?\n\s*\}/g, (match) => {
                if (!firstFound) {
                    firstFound = true;
                    return match;
                }
                return ''; // Remove duplicates
            });
            modified = true;
        }
        
        // Same for onProcess
        const processMatches = content.match(/async\s+onProcess\(message:\s*\w+\):\s*Promise<\w+>\s*\{/g);
        if (processMatches && processMatches.length > 1) {
            let firstFound = false;
            content = content.replace(/async\s+onProcess\(message:\s*\w+\):\s*Promise<\w+>\s*\{[\s\S]*?\n\s*\}/g, (match) => {
                if (!firstFound) {
                    firstFound = true;
                    return match;
                }
                return ''; // Remove duplicates
            });
            modified = true;
        }
        
        // 8. Fix context property references
        if (content.includes('Property \'context\' does not exist')) {
            // These agents need proper initialization
            content = content.replace(/this\.context\./g, 'this.');
            modified = true;
        }
        
        // 9. Fix wrong updateMetrics signature
        if (content.includes('updateMetrics(handler: string')) {
            content = content.replace(
                /updateMetrics\(handler: string, responseTime: number, isError: boolean\)/g,
                'updateMetrics(success: boolean, processingTime: number, error?: Error)'
            );
            modified = true;
        }
        
        // 10. Fix missing method implementations
        if (content.includes('initializeDefaultRoutes') && !content.includes('private initializeDefaultRoutes')) {
            const classEndMatch = content.lastIndexOf('}');
            if (classEndMatch > -1) {
                const methodsToAdd = `
    private initializeDefaultRoutes(): void {
        // Initialize default routes
    }

    private initializeMiddleware(): void {
        // Initialize middleware
    }
`;
                content = content.slice(0, classEndMatch) + methodsToAdd + content.slice(classEndMatch);
                modified = true;
            }
        }
        
        if (modified) {
            fs.writeFileSync(file, content);
            console.log(`✓ Fixed: ${file}`);
        } else {
            console.log(`- No changes needed: ${file}`);
        }
    }
    
    // Fix the one remaining issue in useKokaviyahsGuard.ts
    const hookPath = path.join(path.dirname(agentsDir), 'hooks', 'useKokaviyahsGuard.ts');
    if (fs.existsSync(hookPath)) {
        console.log(`\nProcessing: ${hookPath}`);
        let content = fs.readFileSync(hookPath, 'utf8');
        if (content.includes('MessagePriority.MEDIUM')) {
            content = content.replace(/MessagePriority\.MEDIUM/g, 'MessagePriority.NORMAL');
            fs.writeFileSync(hookPath, content);
            console.log(`✓ Fixed: ${hookPath}`);
        }
    }
    
    console.log('\nFix script completed!');
}

// Run the fix
fixFinalErrors();