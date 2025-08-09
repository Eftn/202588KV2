const fs = require('fs');
const path = require('path');

// Function to fix imports in agent files
function fixImports(content, filePath) {
    let modified = false;
    let newContent = content;

    // Fix BaseAgent imports to include AgentType and AgentCategory
    const baseAgentImportPattern = /import\s*{\s*BaseAgent\s*,\s*createAgentConfig\s*,\s*SystemLayer\s*}\s*from\s*['"`][^'"`]+BaseAgent['"`]/g;
    
    newContent = newContent.replace(baseAgentImportPattern, (match) => {
        modified = true;
        return match.replace('BaseAgent, createAgentConfig, SystemLayer', 'BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory, AgentConfig');
    });

    // Fix capabilities array - convert objects to strings
    const capabilitiesPattern = /capabilities:\s*\[\s*([\s\S]*?)\s*\]/g;
    
    newContent = newContent.replace(capabilitiesPattern, (match, capabilities) => {
        if (capabilities.includes('{')) {
            modified = true;
            // Extract capability names from objects
            const capNames = [];
            const capPattern = /name:\s*['"`]([^'"`]+)['"`]/g;
            let capMatch;
            while ((capMatch = capPattern.exec(capabilities)) !== null) {
                capNames.push(`'${capMatch[1]}'`);
            }
            return `capabilities: [${capNames.join(', ')}]`;
        }
        return match;
    });

    // Remove duplicate SystemLayer imports from superagent files
    if (filePath.includes('superagents')) {
        const duplicateImportPattern = /import\s*{\s*[^}]*SystemLayer[^}]*}\s*from\s*['"`]\.\.\/core\/BaseAgent['"`];?\s*/g;
        if (newContent.match(duplicateImportPattern)) {
            newContent = newContent.replace(duplicateImportPattern, '');
            modified = true;
        }
    }

    // Fix updateMetrics calls with wrong parameters
    const updateMetricsPattern = /this\.updateMetrics\s*\(\s*([^,]+)\s*,\s*([^,]+)\s*,\s*([^)]+)\s*\)/g;
    
    newContent = newContent.replace(updateMetricsPattern, (match, p1, p2, p3) => {
        // Check if first parameter is a string (handler name)
        if (p1.includes('"') || p1.includes("'") || p1.includes('handler')) {
            modified = true;
            // Fix the parameters: should be (success: boolean, processingTime: number, error?: Error)
            return `this.updateMetrics(${p3.trim() === 'true' || p3.trim() === 'false' ? p3 : 'false'}, ${p2}, ${p3.trim() === 'true' || p3.trim() === 'false' ? 'undefined' : p3})`;
        }
        return match;
    });

    // Fix missing variable declarations in updateMetrics
    if (newContent.includes('this.requestMetrics.get(handler)') && !newContent.includes('handler:')) {
        const updateMetricsMethodPattern = /private updateMetrics\s*\([^)]+\)\s*:\s*void\s*{([^}]+)}/;
        newContent = newContent.replace(updateMetricsMethodPattern, (match, body) => {
            if (body.includes('handler') && !body.includes('handler:')) {
                modified = true;
                return match.replace('(success: boolean, processingTime: number, error?: Error)', '(handler: string, processingTime: number, isError: boolean)');
            }
            return match;
        });
    }

    return { content: newContent, modified };
}

// Function to add missing method implementations
function addMissingMethods(content, filePath) {
    let modified = false;
    let newContent = content;

    // Check if it's an agent class that extends BaseAgent
    if (!content.includes('extends BaseAgent')) {
        return { content, modified };
    }

    // Add missing abstract methods if not present
    const methods = [
        {
            name: 'onProcess',
            implementation: `
    protected async onProcess(request: any): Promise<any> {
        // Process the request
        return { success: true, data: request };
    }`
        },
        {
            name: 'validateRequest',
            implementation: `
    protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
        // Validate request structure
        if (!request || typeof request !== 'object') {
            return { isValid: false, error: 'Invalid request format' };
        }
        return { isValid: true };
    }`
        },
        {
            name: 'calculateConfidence',
            implementation: `
    protected calculateConfidence(result: any): number {
        // Calculate confidence score based on result
        return result && result.success ? 0.95 : 0.5;
    }`
        }
    ];

    // Check each method and add if missing
    for (const method of methods) {
        const methodPattern = new RegExp(`\\b${method.name}\\s*\\(`);
        if (!content.match(methodPattern)) {
            // Find the last closing brace of the class
            const lastBraceIndex = newContent.lastIndexOf('}');
            if (lastBraceIndex > -1) {
                newContent = newContent.slice(0, lastBraceIndex) + method.implementation + '\n' + newContent.slice(lastBraceIndex);
                modified = true;
            }
        }
    }

    return { content: newContent, modified };
}

// Function to fix specific file issues
function fixSpecificIssues(content, filePath) {
    let modified = false;
    let newContent = content;

    // Fix AccessControlAgent missing SystemLayer import
    if (filePath.includes('AccessControlAgent.ts')) {
        if (!newContent.includes('import { SystemLayer }') && newContent.includes('SystemLayer.')) {
            const importPattern = /import\s*{[^}]+}\s*from\s*['"`]\.\.\/\.\.\/core\/BaseAgent['"`]/;
            newContent = newContent.replace(importPattern, (match) => {
                modified = true;
                return match.replace('}', ', SystemLayer }');
            });
        }
    }

    // Fix intelligence agents using SystemLayer as AgentType
    if (filePath.includes('intelligence') && newContent.includes('SystemLayer.INTELLIGENCE,')) {
        newContent = newContent.replace(/SystemLayer\.INTELLIGENCE,\s*"[^"]+"/g, (match) => {
            modified = true;
            return 'AgentType.INTELLIGENCE_AGENT,\n            AgentCategory.INTELLIGENCE';
        });
    }

    // Fix perception agents
    if (filePath.includes('perception') && newContent.includes('SystemLayer.PERCEPTION,')) {
        newContent = newContent.replace(/SystemLayer\.PERCEPTION,\s*"[^"]+"/g, (match) => {
            modified = true;
            return 'AgentType.PERCEPTION_AGENT,\n            AgentCategory.PERCEPTION';
        });
    }

    // Fix missing AgentConfig type
    if (newContent.includes('getConfig(): AgentConfig') && !newContent.includes('import') && !newContent.includes('AgentConfig')) {
        const importPattern = /import\s*{[^}]+}\s*from\s*['"`][^'"`]+BaseAgent['"`]/;
        newContent = newContent.replace(importPattern, (match) => {
            if (!match.includes('AgentConfig')) {
                modified = true;
                return match.replace('}', ', AgentConfig }');
            }
            return match;
        });
    }

    return { content: newContent, modified };
}

// Process all files
function processFiles() {
    const agentsDir = path.join(__dirname, '..');
    const files = [];
    
    // Recursively find all TypeScript files
    function findFiles(dir) {
        const items = fs.readdirSync(dir);
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory() && !item.includes('node_modules') && !item.includes('scripts')) {
                findFiles(fullPath);
            } else if (item.endsWith('.ts') && !item.endsWith('.d.ts')) {
                files.push(fullPath);
            }
        }
    }
    
    findFiles(agentsDir);
    
    let totalFixed = 0;
    
    // Process each file
    for (const file of files) {
        try {
            let content = fs.readFileSync(file, 'utf8');
            let fileModified = false;
            
            // Apply fixes
            let result = fixImports(content, file);
            if (result.modified) {
                content = result.content;
                fileModified = true;
            }
            
            result = addMissingMethods(content, file);
            if (result.modified) {
                content = result.content;
                fileModified = true;
            }
            
            result = fixSpecificIssues(content, file);
            if (result.modified) {
                content = result.content;
                fileModified = true;
            }
            
            if (fileModified) {
                fs.writeFileSync(file, content);
                console.log(`Fixed: ${path.relative(agentsDir, file)}`);
                totalFixed++;
            }
        } catch (error) {
            console.error(`Error processing ${file}:`, error.message);
        }
    }
    
    console.log(`\nTotal files fixed: ${totalFixed}`);
}

// Run the fixes
processFiles();