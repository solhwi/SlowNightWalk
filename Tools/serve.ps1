# index.html을 http://localhost:8123 으로 연다 (구글 로그인은 파일을 바로 열면 안 된다). 이 컴퓨터에서만 보인다.
$root = Join-Path $PSScriptRoot '..'
$pages = @{ '/' = 'index.html'; '/index.html' = 'index.html'; '/privacy.html' = 'privacy.html' }   # 이 파일만 보인다
$server = New-Object System.Net.HttpListener
$server.Prefixes.Add('http://localhost:8123/')
$server.Start(); Write-Host 'http://localhost:8123'
while ($server.IsListening) {
  $c = $server.GetContext()
  try {
    $page = $pages[$c.Request.Url.AbsolutePath]
    if ($page) {
      $b = [IO.File]::ReadAllBytes((Join-Path $root $page)); $c.Response.ContentType = 'text/html; charset=utf-8'; $c.Response.Headers.Add('Cache-Control', 'no-store')
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch {} finally { $c.Response.Close() }
}
