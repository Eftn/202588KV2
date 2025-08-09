const fs = require('fs');
const path = require('path');

// Function to fix createAgentConfig calls
function fixCreateAgentConfig(content, filePath) {
    let modified = false;
    let newContent = content;

    // Pattern to match createAgentConfig calls with 5 parameters
    const pattern = /createAgentConfig\s*\(\s*['"`]([^'"`]+)['"`]\s*,\s*['"`]([^'"`]+)['"`]\s*,\s*SystemLayer\.(\w+)\s*,\s*['"`]([^'"`]+)['"`]\s*,\s*\[/g;

    // Map layer names to appropriate agent types and categories
    const layerMappings = {
        'AUTHENTICATION': { type: 'AUTH_AGENT', category: 'AUTH_ROUTING' },
        'DATA_INTEGRITY': { type: 'DATA_AGENT', category: 'DATA_INTEGRITY' },
        'EXECUTION': { type: 'EXECUTION_AGENT', category: 'EXECUTION' },
        'FEEDBACK': { type: 'FEEDBACK_AGENT', category: 'FEEDBACK' },
        'RECOVERY': { type: 'RECOVERY_AGENT', category: 'RECOVERY' },
        'PERCEPTION': { type: 'PERCEPTION_AGENT', category: 'PERCEPTION' },
        'INTELLIGENCE': { type: 'INTELLIGENCE_AGENT', category: 'INTELLIGENCE' },
        'OFFLINE': { type: 'OFFLINE_AGENT', category: 'OFFLINE' }
    };

    newContent = newContent.replace(pattern, (match, id, name, layer, description) => {
        modified = true;
        const mapping = layerMappings[layer] || { type: 'GENERIC_AGENT', category: 'GENERIC' };
        
        // Add AgentType and AgentCategory imports if needed
        if (!newContent.includes('AgentType') && !newContent.includes('import { BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory }')) {
            const importMatch = newContent.match(/import\s*{\s*BaseAgent[^}]*}\s*from\s*['"`][^'"`]+['"`]/);
            if (importMatch) {
                const newImport = importMatch[0].replace('BaseAgent, createAgentConfig, SystemLayer', 'BaseAgent, createAgentConfig, SystemLayer, AgentType, AgentCategory');
                newContent = newContent.replace(importMatch[0], newImport);
            }
        }

        return `createAgentConfig(
            '${id}',
            '${name}',
            AgentType.${mapping.type},
            AgentCategory.${mapping.category},
            SystemLayer.${layer},
            [`;
    });

    // Also fix any remaining 5-parameter calls that might have different formatting
    const altPattern = /createAgentConfig\s*\(\s*['"`]([^'"`]+)['"`]\s*,\s*['"`]([^'"`]+)['"`]\s*,\s*['"`]([^'"`]+)['"`]\s*,\s*['"`]([^'"`]+)['"`]\s*,\s*SystemLayer\.(\w+)\s*\)/g;
    
    newContent = newContent.replace(altPattern, (match, id, name, type, category, layer) => {
        modified = true;
        const mapping = layerMappings[layer] || { type: 'GENERIC_AGENT', category: 'GENERIC' };
        
        return `createAgentConfig(
            '${id}',
            '${name}',
            AgentType.${mapping.type},
            AgentCategory.${mapping.category},
            SystemLayer.${layer})`;
    });

    return { content: newContent, modified };
}

// Function to add missing AgentType values to MasterOrchestrator
function addMissingAgentTypes(content) {
    let modified = false;
    let newContent = content;

    // Check if we need to add missing agent types
    const agentTypePattern = /export enum AgentType\s*{([^}]+)}/s;
    const match = content.match(agentTypePattern);
    
    if (match) {
        const existingTypes = match[1];
        const missingTypes = [
            'AUTH_AGENT = \'AUTH_AGENT\'',
            'DATA_AGENT = \'DATA_AGENT\'',
            'EXECUTION_AGENT = \'EXECUTION_AGENT\'',
            'FEEDBACK_AGENT = \'FEEDBACK_AGENT\'',
            'RECOVERY_AGENT = \'RECOVERY_AGENT\'',
            'PERCEPTION_AGENT = \'PERCEPTION_AGENT\'',
            'INTELLIGENCE_AGENT = \'INTELLIGENCE_AGENT\'',
            'OFFLINE_AGENT = \'OFFLINE_AGENT\'',
            'GENERIC_AGENT = \'GENERIC_AGENT\''
        ];

        let updatedTypes = existingTypes;
        for (const type of missingTypes) {
            const typeName = type.split(' = ')[0];
            if (!existingTypes.includes(typeName)) {
                updatedTypes = updatedTypes.trimEnd() + ',\n    ' + type;
                modified = true;
            }
        }

        if (modified) {
            newContent = newContent.replace(agentTypePattern, `export enum AgentType {${updatedTypes}\n}`);
        }
    }

    return { content: newContent, modified };
}

// Process all agent files
function processAgentFiles() {
    const agentsDir = path.join(__dirname, '..');
    const files = [];
    
    // Recursively find all TypeScript files
    function findFiles(dir) {
        const items = fs.readdirSync(dir);
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory() && !item.includes('node_modules')) {
                findFiles(fullPath);
            } else if (item.endsWith('.ts') && !item.endsWith('.d.ts')) {
                files.push(fullPath);
            }
        }
    }
    
    findFiles(agentsDir);
    
    let totalFixed = 0;
    
    // First, update MasterOrchestrator with missing AgentTypes
    const orchestratorPath = path.join(__dirname, '../../core/MasterOrchestrator.ts');
    if (fs.existsSync(orchestratorPath)) {
        const content = fs.readFileSync(orchestratorPath, 'utf8');
        const result = addMissingAgentTypes(content);
        if (result.modified) {
            fs.writeFileSync(orchestratorPath, result.content);
            console.log('Updated MasterOrchestrator.ts with missing AgentTypes');
        }
    }
    
    // Process each file
    for (const file of files) {
        try {
            const content = fs.readFileSync(file, 'utf8');
            
            // Skip if no createAgentConfig calls
            if (!content.includes('createAgentConfig')) {
                continue;
            }
            
            const result = fixCreateAgentConfig(content, file);
            
            if (result.modified) {
                fs.writeFileSync(file, result.content);
                console.log(`Fixed: ${path.relative(agentsDir, file)}`);
                totalFixed++;
            }
        } catch (error) {
            console.error(`Error processing ${file}:`, error.message);
        }
    }
    
    console.log(`\nTotal files fixed: ${totalFixed}`);
}

// Run the fix
processAgentFiles();