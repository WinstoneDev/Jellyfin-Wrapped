using Microsoft.Data.Sqlite;
using Wrapped;
SQLitePCL.raw.SetProvider(new SQLitePCL.SQLite3Provider_winsqlite3()); var file = Path.GetTempFileName();
try {
    var me = Guid.NewGuid();
    using(var db = new SqliteConnection($"Data Source={file};Pooling=False")) {
        db.Open();
        using var c = db.CreateCommand();
        c.CommandText = """
            CREATE TABLE PlaybackActivity(DateCreated DATETIME, UserId TEXT, ItemType TEXT, ItemName TEXT, PlayDuration INT);
            INSERT INTO PlaybackActivity VALUES
            ('2026-01-01 00:00:00',$me,'Movie','A',300),
            ('2026-01-01 00:06:00',$me,'Movie','A',100),
            ('2026-01-01 00:06:00',$other,'Movie','Private',500),
            ('2025-12-31 23:59:59',$me,'Movie','Old',60),
            ('2027-01-01 00:00:00',$me,'Audio','Future',90),
            ('2026-02-01 12:00:00',$me,'Audio','Ignored',0),
            ('2026-12-31 23:59:59',$me,'Episode','B',900);
            """;
        c.Parameters.AddWithValue("$me",me.ToString("N"));
        c.Parameters.AddWithValue("$other",Guid.NewGuid().ToString("N"));
        c.ExecuteNonQuery();
    }
    var rows = Report.Read(file, me, 2026);
    if(rows.Count!=2 || rows[0]!=new Entry(1,"2026-01-01","Movie","A",400)
       || rows[1]!=new Entry(12,"2026-12-31","Episode","B",900)
       || Report.Read(file, Guid.NewGuid(), 2026).Count!=0) throw new Exception("Invalid report");
    Console.WriteLine("OK: time boundaries, profile isolation, totals, empty profile");
} finally { File.Delete(file); }
