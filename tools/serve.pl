# Servidor local minimo para probar: perl tools/serve.pl 8123
use strict; use IO::Socket::INET; use File::Basename;
my $root = dirname(dirname($0)); my $port = shift || 8123;
my $s = IO::Socket::INET->new(LocalAddr=>'127.0.0.1',LocalPort=>$port,Listen=>20,ReuseAddr=>1) or die $!;
$| = 1; print "http://127.0.0.1:$port\n";
my %t=(html=>'text/html; charset=utf-8',js=>'text/javascript; charset=utf-8',css=>'text/css',png=>'image/png');
while (my $c=$s->accept) { my $l=<$c>; next unless defined $l; while(my $h=<$c>){last if $h=~/^\r?\n$/}
  my ($p)=$l=~m{^GET /([^ ?]*)}; $p='dist/party-con-los-pibes.html' if !defined $p||$p eq ''; $p='' if $p=~/\.\./;
  if(open my $f,'<:raw',"$root/$p"){local $/;my $b=<$f>;my($e)=$p=~/\.(\w+)$/;print $c "HTTP/1.0 200 OK\r\nContent-Type: ".($t{$e||''}||'application/octet-stream')."\r\nCache-Control: no-store\r\nContent-Length: ".length($b)."\r\n\r\n$b"}
  else{print $c "HTTP/1.0 404 Not Found\r\nContent-Length: 0\r\n\r\n"} close $c }
