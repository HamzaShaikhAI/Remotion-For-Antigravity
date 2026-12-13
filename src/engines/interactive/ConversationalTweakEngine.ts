import fs from 'fs';
import ts from 'typescript';

export interface TweakResult {
  filePath: string;
  success: boolean;
  changes: string[];
  originalContent: string;
  updatedContent: string;
  astDiagnostics: string[];
}

const IMPACTED_COLOR_KEYS = new Set(['accentColor', 'color', 'borderColor', 'stroke']);

/**
 * TypeScript Compiler AST-powered visual/physics tweak engine.
 * Parses TSX into a full TypeScript AST and transforms exact property assignments
 * without fragile string regexes, then validates output with ts.transpileModule.
 */
export class ConversationalTweakEngine {
  public static applyTweak(filePath: string, instruction: string, dryRun = false): TweakResult {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Component file not found: ${filePath}`);
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const changes: string[] = [];
    const lower = instruction.toLowerCase();

    const wantBold = lower.includes('bolder') || lower.includes('bold font') || lower.includes('heavy font');
    const wantLight = lower.includes('lighter font') || lower.includes('thinner font') || lower.includes('regular font');
    const shiftMatch = lower.match(/(?:shift|delay)\s+(?:entrance|spring|animation)\s+by\s+(\d+)\s+frames?/);
    const shiftFrames = shiftMatch ? parseInt(shiftMatch[1], 10) : null;

    const bgTarget = lower.includes('dark charcoal') || lower.includes('charcoal theme')
      ? '#121214'
      : lower.includes('pitch black') || lower.includes('pure black')
        ? '#000000'
        : null;
    const wantEmerald = lower.includes('emerald') || lower.includes('cyberpunk green');
    const wantSnappy = lower.includes('snappier') || lower.includes('stiffer');
    const wantBouncy = lower.includes('bounc') || lower.includes('elastic');

    const recordChange = (msg: string) => {
      if (!changes.includes(msg)) changes.push(msg);
    };

    const transformer: ts.TransformerFactory<ts.SourceFile> = (context) => {
      const visit: ts.Visitor = (node) => {
        if (ts.isPropertyAssignment(node)) {
          const propName = ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : '';

          if (propName === 'fontWeight' && (wantBold || wantLight)) {
            const targetWeight = wantBold ? 900 : 400;
            recordChange(`AST updated fontWeight -> ${targetWeight}`);
            return ts.factory.updatePropertyAssignment(
              node,
              node.name,
              ts.factory.createNumericLiteral(targetWeight)
            );
          }

          if (propName === 'frame' && shiftFrames !== null && ts.isIdentifier(node.initializer) && node.initializer.text === 'frame') {
            recordChange(`AST shifted spring frame by ${shiftFrames} frames`);
            return ts.factory.updatePropertyAssignment(
              node,
              node.name,
              ts.factory.createBinaryExpression(
                ts.factory.createIdentifier('frame'),
                ts.factory.createToken(ts.SyntaxKind.MinusToken),
                ts.factory.createNumericLiteral(shiftFrames)
              )
            );
          }

          if (propName === 'backgroundColor' && bgTarget && ts.isStringLiteralLike(node.initializer)) {
            recordChange(`AST updated backgroundColor -> '${bgTarget}'`);
            return ts.factory.updatePropertyAssignment(
              node,
              node.name,
              ts.factory.createStringLiteral(bgTarget, true)
            );
          }

          if (wantEmerald && IMPACTED_COLOR_KEYS.has(propName) && ts.isStringLiteralLike(node.initializer)) {
            const txt = node.initializer.text.toLowerCase();
            if (txt === '#38bdf8' || txt === '#3b82f6') {
              const nextHex = txt === '#38bdf8' ? '#10b981' : '#059669';
              recordChange(`AST shifted ${propName} ${txt} -> ${nextHex}`);
              return ts.factory.updatePropertyAssignment(
                node,
                node.name,
                ts.factory.createStringLiteral(nextHex, true)
              );
            }
          }

          if (propName === 'stiffness' && (wantSnappy || wantBouncy)) {
            const val = wantSnappy ? 220 : 110;
            recordChange(`AST tuned spring stiffness -> ${val}`);
            return ts.factory.updatePropertyAssignment(node, node.name, ts.factory.createNumericLiteral(val));
          }

          if (propName === 'damping' && (wantSnappy || wantBouncy)) {
            const val = wantSnappy ? 22 : 10;
            recordChange(`AST tuned spring damping -> ${val}`);
            return ts.factory.updatePropertyAssignment(node, node.name, ts.factory.createNumericLiteral(val));
          }
        }
        return ts.visitEachChild(node, visit, context);
      };
      return (sf) => ts.visitNode(sf, visit) as ts.SourceFile;
    };

    const result = ts.transform(sourceFile, [transformer]);
    const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
    const updated = changes.length > 0 ? printer.printFile(result.transformed[0]) : content;
    result.dispose();

    const transpileCheck = ts.transpileModule(updated, {
      fileName: filePath,
      reportDiagnostics: true,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
    });
    const astDiagnostics = (transpileCheck.diagnostics || []).map((d) =>
      ts.flattenDiagnosticMessageText(d.messageText, ' ')
    );

    if (astDiagnostics.length > 0) {
      throw new Error(`AST tweak syntax check failed for ${filePath}: ${astDiagnostics.join('; ')}`);
    }

    if (!dryRun && changes.length > 0) {
      fs.writeFileSync(filePath, updated, 'utf8');
    }

    return {
      filePath,
      success: changes.length > 0,
      changes,
      originalContent: content,
      updatedContent: updated,
      astDiagnostics,
    };
  }
}
