# usage: sheet.sh t1,t2,...  (3 parallel workers at half res)
rm -f test/*.jpg; IFS=, read -ra A <<<"$1"; for w in 0 1 2;do l="";for i in "${!A[@]}";do [ $((i%3)) = $w ]&&l="$l,${A[i]}";done;[ -n "$l" ]&&timeout 70 node render.js t ${l#,} 0 .5 $((8100+w)) & done;wait
n=${#A[@]};in="";f="";for i in "${!A[@]}";do in="$in -i test/${A[i]}.jpg";f="$f[$i]scale=400:-1[a$i];";done
ls test; c=$((n/2)); g="";h="";for((i=0;i<c;i++));do g="$g[a$i]";h="$h[a$((i+c))]";done
ffmpeg -v error -y $in -filter_complex "$f${g}hstack=$c[x];${h}hstack=$c[y];[x][y]vstack" test/sheet.jpg
