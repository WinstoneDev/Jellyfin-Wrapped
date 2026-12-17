using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Controller.Net;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;

namespace Wrapped;

public class Plugin(IApplicationPaths paths, IXmlSerializer xml)
    : BasePlugin<BasePluginConfiguration>(paths, xml), IHasWebPages
{
    public override string Name => "Jellyfin Wrapped";
    public override Guid Id => new("d51e347e-49c7-4741-91ae-7e19825b02ac");
    public override string Description => "Your year in movies, TV shows and music";
    public IEnumerable<PluginPageInfo> GetPages()
    {
        yield return new() { Name = "Wrapped", EmbeddedResourcePath = "Wrapped.wrapped.html" };
        yield return new() { Name = "wrapped.js", EmbeddedResourcePath = "Wrapped.wrapped.js" };
    }
}

[ApiController, Authorize, Route("Wrapped")]
public class WrappedController(IApplicationPaths paths, IAuthorizationContext auth) : ControllerBase
{
    [HttpGet("{year:int}"), ResponseCache(NoStore = true)]
    public async Task<IActionResult> Get(int year)
    {
        if (year < 1900 || year > 9998) return BadRequest();
        var info = await auth.GetAuthorizationInfo(HttpContext);
        if (info?.User is null || info.User.Id == Guid.Empty) return Unauthorized();
        var file = Path.Combine(paths.DataPath, "playback_reporting.db");
        if (!System.IO.File.Exists(file)) return NotFound();
        try { return Ok(Report.Read(file, info.User.Id, year)); }
        catch (SqliteException) { return StatusCode(503); }
    }
}

public record Entry(int Month, string Day, string Kind, string Title, long Seconds);
public static class Report
{
    public static List<Entry> Read(string path, Guid user, int year)
    {
        using var db = new SqliteConnection(new SqliteConnectionStringBuilder {
            DataSource = path, Mode = SqliteOpenMode.ReadOnly, Pooling = false, DefaultTimeout = 3
        }.ToString());
        db.Open();
        using var cmd = db.CreateCommand();
        cmd.CommandText = """
            SELECT CAST(substr(DateCreated,6,2) AS INTEGER), substr(DateCreated,1,10),
                   coalesce(ItemType,''), coalesce(ItemName,''), sum(CAST(PlayDuration AS INTEGER))
            FROM PlaybackActivity
            WHERE UserId = $user COLLATE NOCASE AND DateCreated >= $start AND DateCreated < $end
              AND PlayDuration > 0 AND ItemType IN ('Movie','Episode','Audio')
            GROUP BY 1,2,3,4 ORDER BY 2,3,4
            """;
        cmd.Parameters.AddWithValue("$user", user.ToString("N"));
        cmd.Parameters.AddWithValue("$start", $"{year}-01-01");
        cmd.Parameters.AddWithValue("$end", $"{year+1}-01-01");
        using var rows = cmd.ExecuteReader();
        var result = new List<Entry>();
        while (rows.Read())
            result.Add(new(rows.GetInt32(0), rows.GetString(1), rows.GetString(2), rows.GetString(3), rows.GetInt64(4)));
        return result;
    }
}
