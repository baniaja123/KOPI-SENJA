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
            ".mp4" = "video/mp4"
        }

        $extension = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $context.Response.ContentType = if ($contentTypes.ContainsKey($extension)) {
            $contentTypes[$extension]
        } else {
            "application/octet-stream"
        }

        if ($context.Request.HttpMethod -eq "HEAD") {
            $context.Response.StatusCode = 200
            $context.Response.ContentLength64 = $bytes.Length
            $context.Response.Close()
            continue
        }

        $rangeHeader = $context.Request.Headers["Range"]
        if ($extension -eq ".mp4" -and -not [string]::IsNullOrWhiteSpace($rangeHeader) -and
            $rangeHeader.StartsWith("bytes=", [System.StringComparison]::OrdinalIgnoreCase)) {
            $rangeParts = $rangeHeader.Substring(6).Split("-")
            $start = [long]$rangeParts[0]
            $end = if ($rangeParts.Length -gt 1 -and -not [string]::IsNullOrWhiteSpace($rangeParts[1])) {
                [long]$rangeParts[1]
            } else {
                [long]($bytes.Length - 1)
            }
            $end = [Math]::Min($end, [long]($bytes.Length - 1))

            if ($start -le $end -and $start -ge 0) {
                $rangeLength = [int]($end - $start + 1)
                $context.Response.StatusCode = 206
                $context.Response.StatusDescription = "Partial Content"
                $context.Response.Headers["Content-Range"] = "bytes $start-$end/$($bytes.Length)"
                $context.Response.Headers["Accept-Ranges"] = "bytes"
                $context.Response.ContentLength64 = $rangeLength
                try {
                    $context.Response.OutputStream.Write($bytes, [int]$start, $rangeLength)
                } catch {
                    # Browser dapat membatalkan range request saat proses seek atau loading.
                }
                $context.Response.Close()
                continue
            }
        }

        $context.Response.StatusCode = 200
        $context.Response.Headers["Accept-Ranges"] = "bytes"
        $context.Response.ContentLength64 = $bytes.Length
        try {
            $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } catch {
            # Browser dapat menutup koneksi saat video tidak lagi diperlukan.
        }
        $context.Response.Close()
    }
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    $listener.Close()
}
