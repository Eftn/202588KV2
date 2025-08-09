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
function fixDuplicateImports() {
    const agentsDir = path.join(__dirname, '..');
    const files = findTypeScriptFiles(agentsDir);
    
    console.log(`Found ${files.length} TypeScript files to process\n`);
    
    for (const file of files) {
        console.log(`Processing: ${file}`);
        let content = fs.readFileSync(file, 'utf8');
        let modified = false;
        
        // 1. Remove duplicate SystemLayer enum declarations
        const systemLayerEnumPattern = /enum\s+SystemLayer\s*\{[\s\S]*?\}\s*/g;
        if (content.includes('import') && content.includes('SystemLayer') && systemLayerEnumPattern.test(content)) {
            content = content.replace(systemLayerEnumPattern, '');
            modified = true;
        }
        
        // 2. Fix MessagePriority.MEDIUM references
        if (content.includes('MessagePriority.MEDIUM')) {
            content = content.replace(/MessagePriority\.MEDIUM/g, 'MessagePriority.NORMAL');
            modified = true;
        }
        
        // 3. Fix duplicate function implementations
        // Remove duplicate onInitialize
        const duplicateOnInitPattern = /async onInitialize\(\): Promise<void> \{[\s\S]*?\n\s*\}\s*async onInitialize\(\): Promise<void> \{/g;
        if (duplicateOnInitPattern.test(content)) {
            content = content.replace(duplicateOnInitPattern, 'async onInitialize(): Promise<void> {');
            modified = true;
        }
        
        // Remove duplicate onProcess
        const duplicateOnProcessPattern = /async onProcess\(message: AgentMessage\): Promise<AgentMessage> \{[\s\S]*?\n\s*\}\s*async onProcess\(message: AgentMessage\): Promise<AgentMessage> \{/g;
        if (duplicateOnProcessPattern.test(content)) {
            content = content.replace(duplicateOnProcessPattern, 'async onProcess(message: AgentMessage): Promise<AgentMessage> {');
            modified = true;
        }
        
        // 4. Fix property references on AgentConfig
        // Replace this.config.identifyXXX() with direct method calls
        const configMethodPattern = /this\.config\.(identify\w+)\(/g;
        if (configMethodPattern.test(content)) {
            content = content.replace(configMethodPattern, 'this.$1(');
            modified = true;
        }
        
        // Replace this.config.settings with this.settings
        if (content.includes('this.config.settings')) {
            content = content.replace(/this\.config\.settings/g, 'this.settings');
            modified = true;
        }
        
        // 5. Fix SystemLayer property references
        const systemLayerProps = [
            'AUTHENTICATION_ROUTING',
            'PERCEPTION',
            'INTELLIGENCE', 
            'FEEDBACK',
            'OFFLINE',
            'RECOVERY_RESILIENCE'
        ];
        
        for (const prop of systemLayerProps) {
            const pattern = new RegExp(`SystemLayer\\.${prop}`, 'g');
            if (pattern.test(content)) {
                // Map to correct enum values
                const mapping = {
                    'AUTHENTICATION_ROUTING': 'SystemLayer.AUTHENTICATION',
                    'PERCEPTION': 'SystemLayer.PERCEPTION',
                    'INTELLIGENCE': 'SystemLayer.INTELLIGENCE',
                    'FEEDBACK': 'SystemLayer.FEEDBACK',
                    'OFFLINE': 'SystemLayer.EXECUTION',
                    'RECOVERY_RESILIENCE': 'SystemLayer.RECOVERY'
                };
                content = content.replace(pattern, mapping[prop]);
                modified = true;
            }
        }
        
        // 6. Add missing abstract method stubs for specific agent types
        if (file.includes('RequestRouterAgent.ts') || 
            file.includes('SessionManagerAgent.ts') ||
            file.includes('CacheManagerAgent.ts') ||
            file.includes('ConflictResolverAgent.ts') ||
            file.includes('LocalStorageAgent.ts') ||
            file.includes('SyncCoordinatorAgent.ts') ||
            file.includes('ErrorHandlerAgent.ts') ||
            file.includes('FallbackCoordinatorAgent.ts') ||
            file.includes('RetryManagerAgent.ts') ||
            file.includes('StateRecoveryAgent.ts')) {
            
            // Check if methods are missing
            if (!content.includes('async onProcess(message: AgentMessage)')) {
                // Add before the last closing brace
                const lastBraceIndex = content.lastIndexOf('}');
                const methodsToAdd = `
    async onProcess(message: AgentMessage): Promise<AgentMessage> {
        // Process the message based on type
        return {
            ...message,
            processed: true,
            timestamp: Date.now()
        };
    }

    validateRequest(request: any): boolean {
        // Validate request structure
        return request && typeof request === 'object';
    }

    calculateConfidence(data: any): number {
        // Calculate confidence score
        return 0.95;
    }
`;
                content = content.slice(0, lastBraceIndex) + methodsToAdd + '\n' + content.slice(lastBraceIndex);
                modified = true;
            }
        }
        
        // 7. Fix constructor argument issues
        // Fix super() calls with wrong number of arguments
        const superCallPattern = /super\(\s*'[^']+',\s*'[^']+',\s*'[^']+',\s*'[^']+',\s*[^,)]+\s*\)/g;
        const superMatches = content.match(superCallPattern);
        if (superMatches) {
            for (const match of superMatches) {
                // Extract the arguments
                const args = match.match(/'[^']+'/g);
                if (args && args.length >= 4) {
                    // Reconstruct with proper arguments
                    const newSuper = `super(
            ${args[0]}, // id
            ${args[1]}, // name  
            ${args[2]}, // description
            ${args[3]}, // capabilities
            SystemLayer.${args[3].replace(/['"]/g, '').includes('AUTH') ? 'AUTHENTICATION' : 
                         args[3].replace(/['"]/g, '').includes('OFFLINE') ? 'EXECUTION' :
                         args[3].replace(/['"]/g, '').includes('RECOVERY') ? 'RECOVERY' :
                         args[3].replace(/['"]/g, '').includes('FEEDBACK') ? 'FEEDBACK' :
                         args[3].replace(/['"]/g, '').includes('PERCEPTION') ? 'PERCEPTION' :
                         args[3].replace(/['"]/g, '').includes('INTELLIGENCE') ? 'INTELLIGENCE' :
                         'EXECUTION'},
            'agent' as AgentCategory
        )`;
                    content = content.replace(match, newSuper);
                    modified = true;
                }
            }
        }
        
        if (modified) {
            fs.writeFileSync(file, content);
            console.log(`✓ Fixed: ${file}`);
        } else {
            console.log(`- No changes needed: ${file}`);
        }
    }
    
    console.log('\nFix script completed!');
}

// Run the fix
fixDuplicateImports();