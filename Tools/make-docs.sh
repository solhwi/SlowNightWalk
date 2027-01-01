#!/bin/bash
# docs/의 기획서 안에서 <!-- 표:이름 --> 와 <!-- /표 --> 사이를 게임 데이터로 다시 채운다. 글은 건드리지 않는다.
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp); bash Tools/run-html.sh Tools/make-docs.js > "$T"; grep -q '^sk|' "$T" || { echo '표를 만들지 못함'; head -3 "$T"; exit 1; }
for f in docs/*.md; do
  perl -e 'local $/; open F,$ARGV[0]; my $d=<F>; open G,$ARGV[1]; my %t; my $n=""; for (split /\n/,<G>) { if (/^(bg|ch|st|side|dev|len|sk|cnt)\|(.*)/) { $n=$1; $t{$n}.="$2\n" } elsif ($n) { $t{$n}.="$_\n" } } $t{$_} =~ s{^\n}{} for keys %t; $d =~ s/(<!-- 표:(\w+) -->\n).*?(<!-- \/표 -->)/$1.$t{$2}.$3/gse; print $d' "$f" "$T" > "$T.o" && cmp -s "$T.o" "$f" || { cp "$T.o" "$f"; echo "갱신: $f"; }
done
rm -f "$T" "$T.o"
