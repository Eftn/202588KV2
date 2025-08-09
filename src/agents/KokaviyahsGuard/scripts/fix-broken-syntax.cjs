const fs = require('fs');
const path = require('path');

// Files that need fixing based on TypeScript errors
const filesToFix = [
    'agents/intelligence/DecisionSupportAgent.ts',
    'agents/perception/ContextMapperAgent.ts',
    'agents/perception/ScoutAgent.ts',
    'agents/perception/UIObserverAgent.ts',
    'agents/perception/VisualAnalyzerAgent.ts'
];

// Required abstract methods that must be implemented
const requiredMethods = [
    'onInitialize',
    'onProcess',
    'validateRequest',
    'calculateConfidence'
];

function fixBrokenSyntax(filePath) {
    console.log(`\nFixing: ${filePath}`);
    
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        let fixed = false;
        
        // Find and fix broken syntax patterns
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();
            
            // Pattern 1: Incomplete protected declaration
            if (trimmed === 'protected' || trimmed === 'protected ') {
                console.log(`  - Found incomplete protected declaration at line ${i + 1}`);
                // Remove this line and check if next lines are part of broken syntax
                lines[i] = '';
                
                // Look ahead to remove any orphaned code
                let j = i + 1;
                while (j < lines.length && !lines[j].trim().startsWith('protected') && 
                       !lines[j].trim().startsWith('private') && 
                       !lines[j].trim().startsWith('public') &&
                       !lines[j].trim().startsWith('async') &&
                       !lines[j].trim().startsWith('/**') &&
                       !lines[j].trim().startsWith('constructor') &&
                       !lines[j].trim().startsWith('}')) {
                    const nextLine = lines[j].trim();
                    if (nextLine && !nextLine.startsWith('//')) {
                        lines[j] = '';
                    }
                    j++;
                }
                fixed = true;
            }
            
            // Pattern 2: Protected else if (broken syntax)
            else if (trimmed.startsWith('protected else if') || trimmed.startsWith('protected  else if')) {
                console.log(`  - Found broken 'protected else if' at line ${i + 1}`);
                // This is definitely broken - remove it and any following broken code
                lines[i] = '';
                
                // Remove the rest of the broken method
                let braceCount = 0;
                let j = i + 1;
                while (j < lines.length) {
                    const nextLine = lines[j];
                    braceCount += (nextLine.match(/{/g) || []).length;
                    braceCount -= (nextLine.match(/}/g) || []).length;
                    
                    lines[j] = '';
                    
                    if (braceCount <= 0 && nextLine.includes('}')) {
                        break;
                    }
                    j++;
                }
                fixed = true;
            }
            
            // Pattern 3: Orphaned else if at method level
            else if (trimmed.startsWith('} else if') && i > 0) {
                // Check if this is at class method level (not inside a method)
                let insideMethod = false;
                let braceCount = 0;
                for (let k = i - 1; k >= 0; k--) {
                    const prevLine = lines[k];
                    braceCount += (prevLine.match(/}/g) || []).length;
                    braceCount -= (prevLine.match(/{/g) || []).length;
                    
                    if (prevLine.includes('protected') || prevLine.includes('private') || prevLine.includes('public')) {
                        if (braceCount < 0) {
                            insideMethod = true;
                        }
                        break;
                    }
                }
                
                if (!insideMethod) {
                    console.log(`  - Found orphaned '} else if' at line ${i + 1}`);
                    lines[i] = '}';
                    fixed = true;
                }
            }
            
            // Pattern 4: Incomplete method declaration (just "protected });" )
            else if (trimmed.match(/^protected\s*}\s*\)\s*;?\s*$/)) {
                console.log(`  - Found broken protected }); at line ${i + 1}`);
                lines[i] = '';
                fixed = true;
            }
        }
        
        if (fixed) {
            // Clean up empty lines
            content = lines.join('\n');
            
            // Ensure required methods are present
            content = ensureRequiredMethods(content);
            
            // Write the fixed content
            fs.writeFileSync(filePath, content);
            console.log(`  ✓ Fixed ${filePath}`);
            return true;
        } else {
            console.log(`  - No broken patterns found, checking for missing methods...`);
            
            // Still check for required methods
            const updatedContent = ensureRequiredMethods(content);
            if (updatedContent !== content) {
                fs.writeFileSync(filePath, updatedContent);
                console.log(`  ✓ Added missing methods to ${filePath}`);
                return true;
            }
        }
        
    } catch (error) {
        console.error(`  ✗ Error fixing ${filePath}:`, error.message);
    }
    
    return false;
}

function ensureRequiredMethods(content) {
    // Check if all required methods are present
    const missingMethods = [];
    
    for (const method of requiredMethods) {
        const methodRegex = new RegExp(`protected\\s+(async\\s+)?${method}\\s*\\(`);
        if (!methodRegex.test(content)) {
            missingMethods.push(method);
        }
    }
    
    if (missingMethods.length === 0) {
        return content;
    }
    
    console.log(`  - Adding missing methods: ${missingMethods.join(', ')}`);
    
    // Find the last method or the class closing brace
    const lines = content.split('\n');
    let insertIndex = -1;
    let indentLevel = '';
    
    // Find a good place to insert (before the last closing brace of the class)
    for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i].trim() === '}' && i > 0) {
            // Check if this is likely the class closing brace
            let braceCount = 1;
            for (let j = i - 1; j >= 0; j--) {
                braceCount += (lines[j].match(/}/g) || []).length;
                braceCount -= (lines[j].match(/{/g) || []).length;
                
                if (lines[j].includes('export class') && braceCount === 0) {
                    insertIndex = i;
                    // Get the indent level from a nearby method
                    for (let k = i - 1; k >= 0; k--) {
                        if (lines[k].includes('protected') || lines[k].includes('private')) {
                            indentLevel = lines[k].match(/^(\s*)/)[1];
                            break;
                        }
                    }
                    break;
                }
            }
            if (insertIndex !== -1) break;
        }
    }
    
    if (insertIndex === -1) {
        console.log('  - Could not find insertion point for methods');
        return content;
    }
    
    // Insert the missing methods
    const methodImplementations = [];
    
    for (const method of missingMethods) {
        if (method === 'onInitialize') {
            methodImplementations.push(`${indentLevel}protected async onInitialize(): Promise<void> {
${indentLevel}    // Agent-specific initialization
${indentLevel}    this.log('info', \`\${this.context.config.name} initializing...\`);
${indentLevel}}`);
        } else if (method === 'onProcess') {
            methodImplementations.push(`${indentLevel}protected async onProcess(request: any): Promise<any> {
${indentLevel}    // Main processing logic
${indentLevel}    return request;
${indentLevel}}`);
        } else if (method === 'validateRequest') {
            methodImplementations.push(`${indentLevel}protected async validateRequest(request: any): Promise<{ isValid: boolean; error?: string }> {
${indentLevel}    // Basic validation - override in specific agents
${indentLevel}    return { isValid: true };
${indentLevel}}`);
        } else if (method === 'calculateConfidence') {
            methodImplementations.push(`${indentLevel}protected calculateConfidence(result: any): number {
${indentLevel}    // Default confidence calculation
${indentLevel}    return result?.success ? 85 : 0;
${indentLevel}}`);
        }
    }
    
    // Insert the methods
    lines.splice(insertIndex, 0, '', ...methodImplementations.map(m => m.split('\n')).flat(), '');
    
    return lines.join('\n');
}

// Main execution
console.log('Fixing broken agent syntax...\n');

const baseDir = path.join(__dirname, '..');
let fixedCount = 0;

for (const file of filesToFix) {
    const fullPath = path.join(baseDir, file);
    if (fs.existsSync(fullPath)) {
        if (fixBrokenSyntax(fullPath)) {
            fixedCount++;
        }
    } else {
        console.log(`File not found: ${fullPath}`);
    }
}

console.log(`\nFixed ${fixedCount} files.`);
console.log('\nFix script completed!');