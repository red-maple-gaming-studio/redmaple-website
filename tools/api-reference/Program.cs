// Reads the kit's Runtime source and writes every public type and its /// comments as raw JSON.
// Usage: dotnet run -- <Runtime folder> <raw.json>. Then clean.py makes src/data/api-reference.json from it.
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Xml.Linq;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

var options = new CSharpParseOptions(LanguageVersion.Latest, DocumentationMode.Diagnose, preprocessorSymbols: new[] { "UNITY_6000_0_OR_NEWER" });
var trees = Directory.GetFiles(args[0], "*.cs", SearchOption.AllDirectories).OrderBy(f => f, StringComparer.Ordinal)
    .Select(f => CSharpSyntaxTree.ParseText(File.ReadAllText(f), options, f)).ToList();
var refs = ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")).Split(Path.PathSeparator)
    .Where(p => Path.GetFileName(p).StartsWith("System.") || Path.GetFileName(p) is "netstandard.dll" or "mscorlib.dll")
    .Select(p => MetadataReference.CreateFromFile(p));
var comp = CSharpCompilation.Create("RedMapleGS.TurnBased2DRPGKit", trees, refs, new CSharpCompilationOptions(OutputKind.DynamicallyLinkedLibrary));

var shortFmt = SymbolDisplayFormat.MinimallyQualifiedFormat;
string TypeName(ITypeSymbol t) => t.ToDisplayString(shortFmt);

var types = new List<INamedTypeSymbol>();
void Walk(INamespaceOrTypeSymbol s)
{
    foreach (var m in s.GetMembers())
        if (m is INamespaceSymbol n) Walk(n);
        else if (m is INamedTypeSymbol t && t.DeclaredAccessibility == Accessibility.Public && t.Locations.Any(l => l.IsInSource)) { types.Add(t); Walk(t); }
}
Walk(comp.Assembly.GlobalNamespace);

string Inline(XNode n) => n switch
{
    XText t => t.Value,
    XElement e => e.Name.LocalName switch
    {
        "see" or "seealso" => Cref(e),
        "paramref" or "typeparamref" => "`" + (string)e.Attribute("name") + "`",
        "c" => "`" + e.Value + "`",
        "para" => "\n\n" + Inlines(e) + "\n\n",
        "list" => "\n\n" + string.Concat(e.Elements("item").Select(i => "\n\n* " + Squash(Inlines(i)))) + "\n\n",
        "code" => "\n\n" + e.Value + "\n\n",
        _ => Inlines(e),
    },
    _ => "",
};
string Inlines(XElement e) => string.Concat(e.Nodes().Select(Inline));
string Squash(string s) => System.Text.RegularExpressions.Regex.Replace(s, @"\s+", " ").Trim();
string Cref(XElement e)
{
    var id = (string)e.Attribute("cref");
    if (id == null) return "`" + ((string)e.Attribute("langword") ?? e.Value) + "`";
    var sym = id.StartsWith("!") ? null : DocumentationCommentId.GetFirstSymbolForDeclarationId(id, comp);
    string label = sym switch
    {
        null => id[(id.LastIndexOf(':') + 1)..].Split('(')[0].Split('.')[^1],
        INamedTypeSymbol t => t.ToDisplayString(shortFmt),
        _ => sym.ContainingType.Name + "." + (sym is IMethodSymbol { MethodKind: MethodKind.Constructor } ? sym.ContainingType.Name : sym.Name),
    };
    return "[[" + id + "|" + label + "]]";
}
// A partial class has one comment per file; the main file (Name.cs) comes last.
XElement Part(XElement d, string name) => d?.Elements(name).LastOrDefault();
// Fields shown in Unity's Inspector carry a [Tooltip] in place of a comment.
string[] Tooltip(ISymbol s) => s is IFieldSymbol && s.DeclaringSyntaxReferences[0].GetSyntax() is VariableDeclaratorSyntax { Parent.Parent: FieldDeclarationSyntax f }
    ? f.AttributeLists.SelectMany(l => l.Attributes).Where(a => a.Name.ToString() == "Tooltip").Select(a => a.ArgumentList.Arguments[0].Expression).OfType<LiteralExpressionSyntax>().Select(l => l.Token.ValueText).ToArray()
    : Array.Empty<string>();
string[] Blocks(XElement e) => e == null ? Array.Empty<string>() : Inlines(e).Split("\n\n").Select(Squash).Where(s => s != "").ToArray();
string Code(XElement e)
{
    if (e == null) return null;
    var lines = (e.Element("code")?.Value ?? e.Value).Replace("\r", "").Split('\n').ToList();
    while (lines.Count > 0 && lines[0].Trim() == "") lines.RemoveAt(0);
    while (lines.Count > 0 && lines[^1].Trim() == "") lines.RemoveAt(lines.Count - 1);
    int pad = lines.Where(l => l.Trim() != "").Select(l => l.Length - l.TrimStart().Length).DefaultIfEmpty(0).Min();
    return string.Join("\n", lines.Select(l => l.Length >= pad ? l[pad..].TrimEnd() : ""));
}
XElement Doc(ISymbol s, int depth = 0)
{
    var xml = s.GetDocumentationCommentXml(expandIncludes: false);
    if (string.IsNullOrWhiteSpace(xml)) return null;
    XElement x;
    try { x = XElement.Parse(xml, LoadOptions.PreserveWhitespace); } catch { Console.Error.WriteLine("bad xml: " + s); return null; }
    if (x.Descendants("inheritdoc").Any() && depth < 5)
    {
        ISymbol from = s switch { IMethodSymbol m => m.OverriddenMethod, IPropertySymbol p => p.OverriddenProperty, _ => null };
        from ??= s.ContainingType?.AllInterfaces.SelectMany(i => i.GetMembers()).FirstOrDefault(m => SymbolEqualityComparer.Default.Equals(s.ContainingType.FindImplementationForInterfaceMember(m), s));
        return from == null ? null : Doc(from, depth + 1);
    }
    return x;
}

string Mods(SyntaxTokenList mods) => string.Concat(mods.Where(m => m.ValueText is not ("partial" or "async" or "unsafe")).Select(m => m.ValueText + " "));
string Tidy(SyntaxNode n) => System.Text.RegularExpressions.Regex.Replace(Squash(n.WithoutTrivia().ToString()), @"\bRedMapleGS\.TurnBased2DRPGKit\.(Rules\.|Scenarios\.|Battles\.|Json\.)?", "");
string Params(ParameterListSyntax p) => "(" + (p.Parameters.Count > 2
    ? "\n    " + string.Join(",\n    ", p.Parameters.Select(x => Tidy(x.WithAttributeLists(default)))) + ")"
    : string.Join(", ", p.Parameters.Select(x => Tidy(x.WithAttributeLists(default)))) + ")");
string Decl(ISymbol s)
{
    var n = s.DeclaringSyntaxReferences[0].GetSyntax();
    string Where(SyntaxList<TypeParameterConstraintClauseSyntax> c) => string.Concat(c.Select(x => "\n    " + Tidy(x)));
    string iface = s.ContainingType?.TypeKind == TypeKind.Interface ? "" : null;
    switch (n)
    {
        case MethodDeclarationSyntax m: return iface + Mods(m.Modifiers) + Tidy(m.ReturnType) + " " + m.Identifier.ValueText + (m.TypeParameterList is { } tp ? Tidy(tp) : "") + Params(m.ParameterList) + Where(m.ConstraintClauses);
        case ConstructorDeclarationSyntax c: return Mods(c.Modifiers) + c.Identifier.ValueText + Params(c.ParameterList);
        case OperatorDeclarationSyntax o: return Mods(o.Modifiers) + Tidy(o.ReturnType) + " operator " + o.OperatorToken.ValueText + Params(o.ParameterList);
        case ConversionOperatorDeclarationSyntax o: return Mods(o.Modifiers) + o.ImplicitOrExplicitKeyword.ValueText + " operator " + Tidy(o.Type) + Params(o.ParameterList);
        case BasePropertyDeclarationSyntax p:
            var sym = (s as IPropertySymbol);
            string acc = s is IEventSymbol ? "" : " { " + (sym.GetMethod is { DeclaredAccessibility: Accessibility.Public } ? "get; " : "") + (sym.SetMethod is { DeclaredAccessibility: Accessibility.Public } set ? (set.IsInitOnly ? "init; " : "set; ") : "") + "}";
            string nm = p is IndexerDeclarationSyntax ix ? "this[" + string.Join(", ", ix.ParameterList.Parameters.Select(Tidy)) + "]" : s.Name;
            return Mods(p.Modifiers) + (s is IEventSymbol ? "event " : "") + Tidy(p.Type) + " " + nm + acc;
        case VariableDeclaratorSyntax v:
            var f = (BaseFieldDeclarationSyntax)v.Parent.Parent;
            string init = f.Modifiers.Any(m => m.ValueText == "const") && v.Initializer != null ? " " + Tidy(v.Initializer) : "";
            return Mods(f.Modifiers) + (s is IEventSymbol ? "event " : "") + Tidy(f.Declaration.Type) + " " + v.Identifier.ValueText + init;
        case EnumMemberDeclarationSyntax e: return e.Identifier.ValueText;
        case DelegateDeclarationSyntax d: return Mods(d.Modifiers) + "delegate " + Tidy(d.ReturnType) + " " + d.Identifier.ValueText + Params(d.ParameterList);
        case BaseTypeDeclarationSyntax t:
            var ts = (INamedTypeSymbol)s;
            var parts = s.DeclaringSyntaxReferences.Select(r => (BaseTypeDeclarationSyntax)r.GetSyntax()).ToList();
            var modset = new List<string>();
            foreach (var m in parts.SelectMany(x => x.Modifiers).Select(m => m.ValueText)) if (m != "partial" && !modset.Contains(m)) modset.Add(m);
            // The base list, without internal types.
            var bases = ts.TypeKind == TypeKind.Enum ? new List<string>()
                : new[] { ts.BaseType }.Concat(ts.Interfaces).Where(b => b != null && b.SpecialType is not (SpecialType.System_Object or SpecialType.System_ValueType)
                    && (b.TypeKind == TypeKind.Error || b.DeclaredAccessibility == Accessibility.Public)).Select(TypeName).ToList();
            string kw = t is TypeDeclarationSyntax td ? td.Keyword.ValueText : "enum";
            return string.Concat(modset.Select(m => m + " ")) + kw + " " + ts.ToDisplayString(shortFmt) + (bases.Count > 0 ? " : " + string.Join(", ", bases) : "");
    }
    throw new Exception(n.Kind() + " " + s);
}

object Member(ISymbol s)
{
    var d = Doc(s);
    var m = s as IMethodSymbol;
    var ps = m?.Parameters ?? (s as IPropertySymbol)?.Parameters ?? default;
    ITypeSymbol ret = s switch { IMethodSymbol x => x.MethodKind == MethodKind.Constructor ? null : x.ReturnType, IPropertySymbol p => p.Type, IFieldSymbol f => f.Type, IEventSymbol e => e.Type, _ => null };
    string kind = s switch
    {
        IMethodSymbol { MethodKind: MethodKind.Constructor } => "constructor",
        IMethodSymbol { MethodKind: MethodKind.UserDefinedOperator or MethodKind.Conversion } => "operator",
        IMethodSymbol => "method", IPropertySymbol => "property", IEventSymbol => "event",
        IFieldSymbol f when f.ContainingType.TypeKind == TypeKind.Enum => "value", _ => "field",
    };
    string name = kind == "constructor" ? s.ContainingType.Name : kind == "operator" ? Decl(s).Split("operator ")[1].Split('(')[0] is var o ? "operator " + o : "" : s is IPropertySymbol { IsIndexer: true } ? "this[]" : s.Name;
    return new
    {
        id = s.GetDocumentationCommentId(), kind, name,
        types = ps.IsDefault ? Array.Empty<string>() : ps.Select(p => TypeName(p.Type)).ToArray(),
        decl = Decl(s), summary = d?.Element("summary") is { } sum ? Blocks(sum) : Tooltip(s), remarks = Blocks(d?.Element("remarks")),
        @params = ps.IsDefault ? Array.Empty<object>() : ps.Select(p => (object)new { name = p.Name, type = TypeName(p.Type), text = Blocks(d?.Elements("param").FirstOrDefault(x => (string)x.Attribute("name") == p.Name)) }).ToArray(),
        returnType = ret == null ? null : TypeName(ret), returns = Blocks(d?.Element("returns") ?? d?.Element("value")),
        exceptions = d == null ? Array.Empty<object>() : d.Elements("exception").Select(x => (object)new { type = Cref(x), text = Blocks(x) }).ToArray(),
        example = Code(d?.Element("example")), see = d == null ? Array.Empty<string>() : d.Elements("seealso").Select(Cref).ToArray(),
    };
}

var outTypes = types.OrderBy(t => t.ContainingNamespace.ToDisplayString(), StringComparer.Ordinal).ThenBy(t => t.ToDisplayString(shortFmt), StringComparer.OrdinalIgnoreCase).Select(t =>
{
    var d = Doc(t);
    var members = t.TypeKind == TypeKind.Delegate ? new List<ISymbol>() : t.GetMembers().Where(m => !m.IsImplicitlyDeclared && m is not INamedTypeSymbol && m.DeclaredAccessibility == Accessibility.Public
        && !(m is IMethodSymbol x && x.MethodKind is MethodKind.PropertyGet or MethodKind.PropertySet or MethodKind.EventAdd or MethodKind.EventRemove or MethodKind.StaticConstructor)).ToList();
    var uses = t.DeclaringSyntaxReferences.Length;
    return new
    {
        id = t.GetDocumentationCommentId(), name = t.ContainingType != null ? t.ContainingType.Name + "." + t.Name : t.Name, ns = t.ContainingNamespace.ToDisplayString(),
        kind = t.TypeKind.ToString().ToLowerInvariant(), isStatic = t.IsStatic, file = Path.GetFileName(t.Locations[0].SourceTree.FilePath),
        decl = Decl(t), summary = Blocks(Part(d, "summary")), remarks = Blocks(Part(d, "remarks")), example = Code(d?.Element("example")),
        see = d == null ? Array.Empty<string>() : d.Elements("seealso").Select(Cref).ToArray(), members = members.Select(Member).ToArray(),
    };
}).ToArray();
File.WriteAllText(args[1], JsonSerializer.Serialize(outTypes, new JsonSerializerOptions { WriteIndented = true, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping }));
Console.WriteLine(outTypes.Length + " types: " + string.Join(", ", outTypes.GroupBy(t => t.ns).Select(g => g.Key + " " + g.Count())) + " | " + string.Join(", ", outTypes.GroupBy(t => t.kind).Select(g => g.Key + " " + g.Count())));
Console.WriteLine("members " + outTypes.Sum(t => t.members.Length));
