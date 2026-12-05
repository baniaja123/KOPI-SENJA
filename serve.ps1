$port = 8080
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$rootPrefix = $root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
    Write-Host "Kopi Senja aktif di http://127.0.0.1:$port/"

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $relativePath = [Uri]::UnescapeDataString(
            $context.Request.Url.AbsolutePath.TrimStart("/")
        )
        if ([string]::IsNullOrWhiteSpace($relativePath)) {
            $relativePath = "index.html"
        }

        $fullPath = [System.IO.Path]::GetFullPath(
            (Join-Path $root $relativePath)
        )

        if (-not $fullPath.StartsWith(
            $rootPrefix,
            [System.StringComparison]::OrdinalIgnoreCase
        )) {
            $context.Response.StatusCode = 403
            $context.Response.Close()
            continue
        }

        if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
            $context.Response.StatusCode = 404
            $context.Response.Close()
            continue
        }

        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
        $contentTypes = @{
            ".html" = "text/html"
            ".htm" = "text/html"
            ".css" = "text/css"
            ".js" = "application/javascript"
            ".json" = "application/json"
            ".jpg" = "image/jpeg"
            ".jpeg" = "image/jpeg"
            ".png" = "image/png"
            ".svg" = "image/svg+xml"
            ".ico" = "image/x-icon"
        }

        $extension = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $context.Response.StatusCode = 200
        $context.Response.ContentType = if ($contentTypes.ContainsKey($extension)) {
            $contentTypes[$extension]
        } else {
            "application/octet-stream"
        }
        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        $context.Response.Close()
    }
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    $listener.Close()
}
