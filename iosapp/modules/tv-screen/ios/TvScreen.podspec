Pod::Spec.new do |s|
  s.name           = 'TvScreen'
  s.version        = '1.0.0'
  s.summary        = "Couch Commotion's TV page on a connected display"
  s.author         = 'Toolshed Apps LLC'
  s.homepage       = 'https://couchcommotion.com'
  s.license        = 'Proprietary'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files   = '*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
