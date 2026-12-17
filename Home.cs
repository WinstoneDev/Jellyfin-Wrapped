using System.Runtime.Loader;
using System.Text.Json;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Plugins;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Wrapped;

public class Registration : IPluginServiceRegistrator
{
    public void RegisterServices(IServiceCollection services, IServerApplicationHost host)
        => services.AddHostedService<Home>();
}

public class Home(ILogger<Home> logger) : IHostedService
{
    public Task StartAsync(CancellationToken token)
    {
        try
        {
            var method = AssemblyLoadContext.All.SelectMany(c=>c.Assemblies)
                .Select(a=>a.GetType("Jellyfin.Plugin.FileTransformation.PluginInterface"))
                .FirstOrDefault(t=>t!=null)?.GetMethod("RegisterTransformation");
            if (method == null) { logger.LogWarning("Wrapped: File Transformation unavailable"); return Task.CompletedTask; }
            var json = JsonSerializer.Serialize(new {
                id="d51e347e-49c7-4741-91ae-7e19825b02ac",
                fileNamePattern=@"(?i)(^|/)index\.html$",
                callbackAssembly=typeof(Home).Assembly.FullName,
                callbackClass=typeof(Home).FullName, callbackMethod=nameof(Patch)
            });
            var parse = method.GetParameters()[0].ParameterType.GetMethod("Parse", [typeof(string)]);
            method.Invoke(null,[parse!.Invoke(null,[json])]);
            logger.LogInformation("Wrapped: home integration registered");
        }
        catch(Exception ex) { logger.LogWarning(ex,"Wrapped: home integration unavailable"); }
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken token) => Task.CompletedTask;
    public record Input(string Contents);
    public static string Patch(Input input)
    {
        var html = input.Contents;
        var pos = html.LastIndexOf("</body>", StringComparison.OrdinalIgnoreCase);
        return pos<0 || html.Contains("Wrapped/ui.js") ? html :
            html.Insert(pos, """<script type="module" src="../Wrapped/ui.js?v=0310"></script>""");
    }
}

[ApiController, Route("Wrapped")]
public class AssetsController : ControllerBase
{
    private static string Resource(string name)
    {
        using var r = new StreamReader(typeof(Home).Assembly.GetManifestResourceStream("Wrapped."+name)!);
        return r.ReadToEnd();
    }

    // Only the static interface is public. Reports always require a user session.
    [AllowAnonymous, HttpGet("ui.js")]
    public IActionResult Script() => Content(Resource("wrapped.js")+"\nconst template="+
        JsonSerializer.Serialize(Resource("wrapped.html"))+";\n"+Resource("home.js"),"text/javascript");
}
