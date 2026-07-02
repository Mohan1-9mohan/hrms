# Fix announcementSlice.ts
$f = "src\store\slices\announcementSlice.ts"
$lines = Get-Content $f
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'await api\.createAnnouncement\(announcementData\)') {
        $lines[$i] = $lines[$i] -replace 'api\.createAnnouncement\(announcementData\)', 'api.createAnnouncement("", announcementData)'
    }
    if ($lines[$i] -match 'await api\.deleteAnnouncement\(id\)') {
        $lines[$i] = $lines[$i] -replace 'api\.deleteAnnouncement\(id\)', 'api.deleteAnnouncement("", id)'
    }
}
$lines | Set-Content $f
Write-Host "announcementSlice fixed"

# Fix payrollSlice.ts
$f2 = "src\store\slices\payrollSlice.ts"
$lines2 = Get-Content $f2
for ($i = 0; $i -lt $lines2.Length; $i++) {
    if ($lines2[$i] -match 'await api\.createPayslip\(payslipData\)') {
        $lines2[$i] = $lines2[$i] -replace 'api\.createPayslip\(payslipData\)', 'api.createPayslip("", payslipData)'
    }
}
$lines2 | Set-Content $f2
Write-Host "payrollSlice fixed"