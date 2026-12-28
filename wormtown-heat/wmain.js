// The big downtown blocks, one line each, set down from looking at the city's record photo of the building. No photograph is used in the game.
'use strict';
// id | wall and colour | trim | storeys | bay in metres | windows | street floor | cornice | more
//   walls     br brick, pb smooth brick, st plaster, sn stone, tr panel
//   windows   f one, p pair, t three, W wide glass, a arched, A arched pair, r round, b long band, x open parking deck.  A digit repeats: f3p2 is three rows of f, then two of p, from the second storey up
//   street    colour of the shop frames, then the piers, then an awning colour or -
//   cornice   height and reach in metres, colour, kind;  or - for none
//   n:1 in more   windows down to the ground on every side, no shops (hospital, schools, mills)
//   more      z:percent,wall,colour changes the wall from that height up · s:colour spandrels · u:height of the street floor · q:colour quoins · l:colour lintels and sills
window.WMAIN = `
31004|br 9a4f40|cfc4ae|5|3.4|p3f1|2a2a2c c9bfab 1f1f22|.7 .4 8a4436 dentil|l:cfc4ae
31008|pb a54944|d8cbb0|5|3.1|f3p1|5a4a40 d6c5a4 6b5348|.6 .35 93403b dentil|l:c98a7c
30998|br 8c4638|cdb98c|5|3.4|p4|17171a 1b1b1d 1b1b1d|.7 .4 c9b48c dentil|l:cbbb98
31007|st b8977a|c5a78a|6|4.2|W1p4|1d2022 2d2f31 -|.5 .3 a98a6e cap|s:a98768 u:5
30945|br 8d3f34|d0c4ae|5|4.2|p2A1p1|e6e5e0 e2e0d9 -|.7 .45 7d382e bracket|l:d0c4ae
30920|br 7f3e33|c9bba2|4|4.6|t1W1f1|1f4a3c cfcac0 -|.6 .4 6f352b dentil|l:c9bba2
30944|st c9c8c4|e8e6e0|4|3.6|t3|2c2c30 b9b8b5 -|.8 .5 d8d6d0 bracket|s:b2b2b0
31006|tr 3b4043|2a2d30|3|3.8|W2|202428 3b4043 -|-|u:4.6
30986|sn c4b89f|d3c9b2|10|3.9|p9|121315 c4b89f -|1.1 .8 cfc4ad bracket|s:b9ac92 u:5.4
31016|br 8f4537|ece9e2|7|4.4|t6|191a1c 6a3a30 -|.8 .5 2e5a4c bracket|l:ece9e2
30921|br 9b4c39|d8ccb4|5|3.0|f4|ddd6c4 e0d9c8 -|.8 .45 7f3d2f bracket|l:d8ccb4
33228|sn bdae96|cdc0a9|11|3.1|f10|18191b 1f2022 -|1.4 1.1 b9aa92 bracket|u:7.5 l:cdc0a9
30909|br b4664a|c07a5c|7|7.5|x6|6c5a4e a7664d -|-|s:b8694c
30952|tr 96928a|8a867e|5|9|x4|5a5852 8e8a82 -|-|s:989489
30988|br 9c4335|e2d9c4|5|2.7|W1a2f1|6d6a62 a59d8c -|.8 .5 e0d6c0 bracket|l:e2d9c4 z:80,ro,4a4d54
31017|br 954a3b|efece6|8|3.7|t7|121417 26282b -|1 .7 7d3f32 bracket|s:e9e6df l:efece6
30991|st c6b791|d2c5a2|7|3.8|p6|2b2a26 c0b18c -|.8 .5 c2b28a cap|s:b8a981
33286|st bdb7a8|d4cfc2|4|3.4|p3|33404c b7b1a2 -|-|s:7d97b3
31002|br 86402f|b9ac98|2|4.6|W1|e2e0da 7f3c2d -|-|u:4.6
31014|br b28a5a|cdb083|6|3.8|t5|121316 1e1e20 17171a|1 .7 a8804f bracket|l:c9ab7a s:a17b4d
33285|st d2cbb8|ddd7c6|5|4.6|W3t1|26364a cfc8b4 23478c|.9 .5 d6cfbd dentil|s:c4bda9
30987|sn cbbf9f|d8cdb0|2|5.2|p1|3a3528 cbbf9f -|.9 .55 d3c8ab dentil|u:7 l:d8cdb0
33199|br b39569|a9876c|7|3.2|p3r1f2|2f3130 b08c70 -|.8 .5 a98b60 dentil|z:0,rk,b28d72 l:b5916f
30993|br 9d5b40|b89a7c|5|4.0|W4|2a2320 8f523a -|.5 .3 8f523a cap|l:a99078
30913|sn b9ad96|c6bba6|4|3.3|p2f1|4a2a24 b2a68f -|.6 .4 c0b49c cap|l:c6bba6
30984|sn a7a08f|b3ac9b|3|4.4|p2|2c2d2d a7a08f -|1.1 .8 b1aa98 dentil|u:6 l:b3ac9b
31005|st c9b798|d2c2a5|2|7|W1|2a2624 c4b293 -|-|u:4.4
33235|st dcd6c4|e6e1d2|5|3.5|W4|e8e6de d8d2c0 -|.9 .5 d8d2c0 dentil|s:5f7a5c u:5
33234|st cfc5a8|ddd4ba|2|3.2|W1|22262a 1f2326 -|.7 .4 d6ccb0 dentil|s:2b3034
30972|sn d8d5cb|e2dfd6|10|4.4|A1p3A1p4|26282a d3d0c6 -|1.4 1.1 dedbd1 bracket|l:e2dfd6 u:6.5
33278|br 6f4336|dcd6c8|10|3.3|r1f8|2c2c2c d9d3c4 -|1.5 1.1 e0dacb bracket|z:0,sn,d6d0c1 z:26,br,6f4336 z:84,sn,d9d3c4 l:dcd6c8 u:6.5 q:d9d3c4
30969|st 9d9683|a59e8b|3|7|b2|2a2e30 958e7b -|-|s:978f7c
30989|br 7a4a38|a98d72|7|3.4|p4r1f1|1f2a26 6e4333 -|1 .7 5d3a2d bracket|l:a98d72
30995|st b3a07c|bfae8b|2|4.2|W1|2a3a32 ad9a76 1f5a45|.7 .3 a9976f cap|u:4.4
30912|br a15a42|cdbfa8|9|3.4|p8|3a3d3c c3b59e -|.8 .5 8c4c37 cap|z:0,sn,c0b29b z:12,br,a15a42 l:cdbfa8
33279|br 98402f|e4dccb|5|2.8|a4|16181a 1e2022 -|.9 .55 8a3a2b bracket|l:e4dccb
30971|br 8a4432|a87a5c|5|3.4|W1f3|24514a 2a5a52 -|.7 .4 7a3c2c dentil|l:a87a5c
33197|br a68b6a|cdc3ab|4|3.4|p3|3a3a38 a68b6a -|.8 .4 cabfa6 cap|l:cdc3ab u:3.8
30990|st dcd8cc|e6e3d8|10|4.2|W9|8f2a26 d6d2c6 a02c28|.9 .5 d9d5c9 dentil|s:cbc7bb
30981|sn d9d5ca|e2dfd5|10|3.4|p9|17181a cfcbc0 -|1.2 .9 dcd8cd bracket|u:7 l:e2dfd5
33217|st d3cbb3|dfd8c4|5|3.2|t2r1p1|262a2c c8c0a8 -|.9 .6 d3cbb3 bracket|l:dfd8c4 s:c3bba3
30922|br a5653f|c9b394|4|4.0|p3|1c1c1e 96603f 1b1b1d|.5 .25 99603c cap|l:c3a98a
33274|br b98544|7f4a33|4|3.0|f3|3a1a18 7d4433 -|.7 .4 9c6a36 dentil|l:cba56a
30904|br bb9560|cbb183|8|3.4|p7|3f3a32 b59060 -|-|s:a78553
30889|br 80403a|ebe7dc|3|3.6|f2|efece2 80403a -|.8 .5 ebe7dc dentil|l:ebe7dc u:4.4
30976|st cdb784|c3b9a2|8|3.2|p3f4|2b2a28 beb39c -|1 .7 c4ae7c bracket|z:0,sn,bfb49d z:26,st,cdb784 l:d6c595
30968|tr c8c2b4|b5afa2|3|5|W2|2e4a42 aaa598 -|.5 .9 d6d0c2 cap|s:3b4a48
25690|br c2a18f|e0d6c8|9|4.6|p9|- - -|-|n:1 l:e0d6c8 s:d3bcab
21849|br a4523d|c9b7a0|5|5|b5|- - -|.4 .5 8e8a84 cap|n:1 l:c9b7a0
33302|tr cfd0cf|a9abac|6|4|p5|1c1d1f c9c9c6 5a5a48|-|s:7d6a5a
41148|st d8d6ce|8b7a68|2|9|b1|a32a2c 8b7a68 -|-|u:4.6
33351|br 8a4536|6b3a30|4|3.6|a4|- - -|.4 .25 7a3e31 cap|n:1 l:9a7a64
31010|sn cbc1b0|b9b0a0|9|4.4|p8|20242a b9b0a0 -|-|s:bcb2a1
33281|st bfae90|b3a283|12|3.2|W11|2a2d30 a9b2b8 -|-|z:0,tr,b4bfc7 z:28,st,bfae90 s:b3a283
31011|st c3b594|b5a686|20|3.2|p19|1f2224 b9ab8b -|-|s:b5a686
23492|br 8f4a3b|6a3a30|3|3.6|f3|- - -|.4 .3 7d4034 dentil|n:1 l:6a3a30
33301|st cfc8b4|bdb6a2|5|6|x5|2a2c2e cfc8b4 -|-|-
30996|st e6e4de|d2d0c9|4|7|x4|2a2c2e e6e4de -|-|-
28182|br a8715a|8f5f4b|17|3.6|t9|- - -|-|n:1 l:7d5647
27687|br 7a463a|b8c2c4|2|6|b2|- - -|.3 .4 8f9698 cap|n:1
33249|st b9b6ae|a8a59d|24|3.4|f9|1a1b1d a8a59d -|-|u:7 s:aaa79f
31020|st aaa397|9b9488|2|2.6|f1|16181a a39c90 -|-|u:4.6
35268|br a2533a|b87b62|4|3.8|a3f1|- - -|.4 .25 8d4732 cap|n:1 l:b87b62
30967|st 8c8478|7d766b|15|5|W9|1c1e20 80796e -|-|s:7d766b
44729|br a75c42|8d4c37|3|4.5|a3|- - -|.4 .25 934f39 cap|n:1 l:c08d75
41068|br a5533f|8f4434|5|3.6|a5|- - -|.7 .4 8f4434 dentil|n:1 l:bb8a74
25603|br 9c5a45|d8cbb0|4|4|t2A1f1|- - -|.9 .5 d8cbb0 dentil|n:1 l:d8cbb0
37613|br 7c4338|c9b89c|3|4.6|p3|- - -|.4 .6 5a4a44 cap|n:1 l:c9b89c
33210|br a77c52|8f6a46|7|6|x7|2a2c2e a77c52 -|-|-
28144|tr 4c5054|3d4145|6|5|x6|24282b 4c5054 -|-|-
33284|tr 9a9ea3|7d8186|6|3.8|p5|2a2d30 a9aaac -|-|s:a8683f
35288|tr 6d8bab|8f98a0|3|7|W2|2c3e55 8f98a0 -|-|u:5
44579|tr c9ccce|4a7086|2|9|b2|- - -|.4 .4 3f6f8a cap|n:1
35325|tr b3503c|8f9498|2|5|W1|2c3a40 8f9498 -|-|s:b3503c
25689|st a8a498|98948a|4|7|x4|2a2c2e a8a498 -|-|-
33291|st cdbb8f|bfae84|3|2.4|f2|1d1f21 c2b084 -|.8 .5 cdbb8f cap|u:4.6
30973|sn d3cdbf|c5bfb0|6|3.6|p5|1d1f22 23262a -|.9 .6 cfc8b9 bracket|l:e0dacb
44250|br a2523f|8c4535|5|3.4|a5|- - -|.4 .25 8f4837 cap|n:1 l:b98570
41178|br 8a5142|d6cfb8|4|4.6|W4|- - -|.4 .3 d6cfb8 cap|n:1 s:d6cfb8
30534|br a17c64|8c6a55|17|3.8|p9|- - -|-|n:1 s:8f8d88
41269|tr 5a6fa3|9aa0a8|2|8|b2|- - -|-|n:1
51776|br 95503f|ddd3bf|4|4.2|p4|- - -|.6 .4 ddd3bf cap|n:1 l:ddd3bf
31022|br 87483a|c9b79c|4|4.6|p4|- - -|.5 .6 6f9a88 cap|n:1 l:c9b79c
47641|tr dedfdd|8a8f92|2|10|b1|3a3d42 c4c6c4 -|-|u:4.2
19020|br 7c3a2f|5f2d26|3|4|a3|- - -|.4 .25 6d3329 cap|n:1 l:a98a76
23412|br 95493c|e3dccb|3|4.4|p3|- - -|.6 .5 e3dccb dentil|n:1 l:e3dccb
14947|br 94604a|c0a88f|2|7|b2|- - -|.3 .2 a08a74 cap|n:1
16584|br a98c70|cfc2ab|3|4.2|p3|- - -|.3 .3 cfc2ab cap|n:1 s:cfc2ab
25635|br a77f62|ddd5c4|19|3.4|f9|- - -|-|n:1 s:ddd5c4
33813|br 6d5a54|c08a52|4|5.4|p4|- - -|-|n:1 s:b5753f
23451|br a0503f|c98f7a|5|4|p5|- - -|-|n:1 l:c98f7a
14698|br 6d3f33|9aa3a5|2|6|b2|- - -|.3 .3 9aa3a5 cap|n:1
40841|br a24f38|7d3b2c|3|3.8|p1a1p1|- - -|.6 .5 7d3b2c dentil|n:1 l:7d3b2c
33022|tr a9b6bd|d9dcdc|5|4|b5|- - -|-|n:1 s:5f8aa0
33392|st bdb39c|a89e88|5|4.6|p5|- - -|.4 .2 a89e88 cap|n:1
30619|br a3694f|cfc9bd|11|4.6|W9|- - -|-|n:1 s:c4bfb4
44061|br 9c6455|d6c7a8|3|4.4|t2a1|- - -|.8 .6 6f9384 cap|n:1 l:d6c7a8 q:d6c7a8
48370|br b08c68|e4d29a|3|3|f3|- - -|.3 .3 e4d29a cap|n:1
33305|br 9a5140|c7ab8c|3|5|f2|24272a c7ab8c -|.6 .3 c7ab8c cap|l:c7ab8c
41175|br 7f4336|69372c|4|4.6|p4|- - -|-|n:1 l:9c8a7c
30795|br a45943|c98f78|10|3.6|p9|- - -|-|n:1
33183|br 94573f|b9b2a6|10|3.4|p9|- - -|-|n:1 l:b9b2a6
35378|st ded5bd|e0a21f|5|3.8|p4|e3a51c e0a21f -|-|l:e0a21f
44447|br 7f4b3e|6f3f34|4|3.8|t4|- - -|-|n:1 l:c8c2b5
30992|tr 3d4448|2c3134|5|2.4|W5|2a2f33 3a4044 -|-|n:1
30897|st b4a591|a79882|8|5|f7|- - -|.4 .2 a79882 cap|n:1
25610|br 8d4a39|b9a68e|4|3.8|a4|- - -|.5 .3 7d4032 cap|n:1 l:b9a68e
25846|br 74432f|b0a48f|2|5|b2|- - -|.5 .4 7e3f2e cap|n:1
25588|st bfb19a|b0a28c|4|2.8|f3|3a3634 b8aa94 -|.8 .5 c5b8a2 cap|u:5
38805|br 8f5646|ece8dd|3|4.2|t3|- - -|.6 .5 ece8dd cap|n:1 l:ece8dd
33013|br a0503c|85402f|2|5|W2|- - -|.6 .4 8f4634 dentil|n:1
35262|br 6b4037|b8b6a4|2|4|a2|- - -|-|n:1 l:c4bcab
25963|br b39c7a|6b5648|7|3.8|p6|- - -|-|n:1 s:6b5648
53972|tr 6f7274|e7e2d4|2|8|b1|24282b 8f5f4a -|.4 .4 e7e2d4 cap|u:4.4 s:2f6fb5
23952|br 95523f|c49a80|4|5|b4|- - -|.3 .3 c49a80 cap|n:1 l:6f8890
26403|tr dcdedd|4a5f8a|2|6|b2|- - -|-|n:1
14960|st c9b096|b8552f|2|9|b1|24282b c9b096 -|.4 .3 b8552f cap|u:4.4
16580|st b8986f|a5865f|1|9|p1|- - -|-|n:1
23948|tr 8d949c|d7dadb|2|10|b2|- - -|-|n:1
47266|br 7d4b40|a08a78|2|7|b1|26292c 8b6a58 4a6890|.4 .4 6d7478 cap|u:4.2
21873|br 93523d|4a3f38|3|5|b3|- - -|.4 .4 4a3f38 cap|n:1
50073|tr d3d5d4|a4a7a8|2|7|f2|- - -|.6 .3 a4a7a8 cap|n:1
14950|st cdc8b9|b6b1a2|4|4.4|t4|- - -|.4 .2 bdb8a9 cap|n:1 l:b6b1a2
13388|st d6d1be|8f4a3a|1|8|W1|2a2c2e d6d1be -|.4 .9 a89f8a cap|u:3.4
47185|br 6e4a3d|573a30|4|3.6|a4|- - -|-|n:1 l:8d7d70
53794|br a04f3e|cfc4b0|3|4.4|t3|- - -|.5 .6 6a7076 cap|n:1 l:cfc4b0 s:cfc4b0
43851|st d8cdb8|b03a35|1|7|W1|2a2c2e d8cdb8 b03a35|.4 .4 c9bda6 cap|u:3.6
35492|br 83392f|c9b9a4|5|3.6|p5|- - -|.6 .4 74322a dentil|n:1 l:c9b9a4
28167|br a8684c|8a5a45|6|4|p6|- - -|.3 .2 97593f cap|n:1 l:8a7f74
32717|st c98a55|7d4a35|1|7|W1|3a2a22 c98a55 -|.6 .8 7d4a35 cap|u:4
14894|tr d9dbdc|b2353a|1|6|W1|22262a d9dbdc -|.7 .4 cfd1d2 cap|u:4.2
40845|br 87503f|8a97a3|3|5|b3|- - -|.3 .3 8a97a3 cap|n:1 s:8a97a3
28145|st cfc3b0|7a4438|8|3.8|p7|1d1f22 7a4438 -|.4 .4 cfc3b0 cap|u:4 z:0,br,7a4438 z:30,st,cfc3b0
43955|br b39478|6f8f85|15|3.6|p9|- - -|-|n:1 s:6f8f85
44975|br a5664f|d9ccb5|4|3.8|p4|- - -|.7 .5 d9ccb5 dentil|n:1 l:d9ccb5 q:d9ccb5
30970|br 8b4e3e|b59f84|5|3.4|p3a1|- - -|.5 .3 7d4436 cap|n:1 l:b59f84
46032|st cdb591|6b4a38|1|7|W1|3a2f28 b59a78 -|.5 .5 bda583 cap|u:3.4
44431|tr 9a9c9c|a33d40|1|14|f1|- - -|-|n:1
35177|br 7d3b30|c8b8a4|3|4.4|p3|- - -|.4 .3 c8b8a4 cap|n:1 l:c8b8a4
23487|br 93453a|d8d2c6|4|4|a4|- - -|.3 .3 803a30 cap|n:1 l:d8d2c6
49934|br 94503f|b9a68f|3|4|a3|- - -|.4 .3 7f4335 cap|n:1 l:b9a68f
12023|br b39c7c|5a5f66|3|5|W2t1|- - -|.4 .2 6a6f76 cap|n:1
8447|br 7a4434|b8ada0|4|6|t4|- - -|.4 .2 6a3a2d cap|n:1
21882|tr cbbda9|8f9ba3|10|4.2|t10|- - -|.5 .2 b9ab98 cap|n:1 s:93a3ae
31012|sn cdbfa4|b9ab90|18|3.4|p18|- - -|1 .3 c2b498 cap|n:1 s:b9ab90
56028|tr 8d969d|6d757b|3|7|t2b1|- - -|.4 .2 6d757b cap|n:1
21662|tr a5a49e|8b8a84|1|12|f1|- - -|-|n:1
26648|br 6f3a33|e8e6e0|16|3.6|t16|- - -|-|n:1 s:e8e6e0
13919|sn dcd3c0|b9b2a2|6|3.6|p6|- - -|.8 .4 e6dece cap|n:1 l:cfc6b3
21860|br 84402f|d9cdb8|3|3.6|t3|- - -|.4 .3 d9d3c4 cap|n:1 l:d9cdb8
31021|br 6f3427|4f8372|3|5|p3|- - -|.6 .5 4f8372 cap|n:1 l:b7a58c
53227|br a08d73|8b7a62|1|14|f1|- - -|-|n:1
13967|st e2dac6|8a3a2c|1|7|W1|2a2c2e e2dac6 -|.7 .4 d5ccb6 cap|u:4
12278|st dfd8c8|b43a34|1|8|W1|2a2c2e dfd8c8 -|.7 .4 cfc7b4 cap|u:4
46443|tr b7ac93|9a907a|1|14|f1|- - -|-|n:1
16861|tr d9dad2|f2f1ec|6|3.8|p6|- - -|.6 .5 f2f1ec cap|n:1 s:c3c6bf
16860|tr b4b7b4|f2f1ec|5|3.8|p5|- - -|.6 .5 f2f1ec cap|n:1 s:c9cbc7
25406|br 8c4233|dcd4c4|4|4.2|p4|- - -|.6 .5 dcd4c4 cap|n:1 l:dcd4c4 q:a85a48
11982|tr c9a67e|a98b67|2|12|f1|- - -|-|n:1
10422|tr c9ccca|a4a8a8|1|14|f1|- - -|-|n:1
55546|st cdb491|a98a66|1|9|W1|e6e6e2 b99b74 -|.9 .4 c2a884 cap|u:4.4 z:60,st,d8c4a6
13522|tr b9bfc0|3c4448|2|4.5|W2|- - -|.4 .2 dfe1df cap|n:1 s:dfe3e2
19261|br 82382c|d9d2c6|4|5|W4|- - -|.5 .3 d9d2c6 cap|n:1 s:3f5a58
30980|st e2d6bf|cbbda4|6|4|A2p4|1c1e20 d6c9b0 -|1 .8 cdbfa6 bracket|l:cbbda4 u:5.2
16858|br 74382d|c9c0b2|6|3.8|p6|- - -|.3 .2 5f2d24 cap|n:1
40489|br 96573f|e6e2d8|3|4.4|f3|- - -|.6 .6 e6e2d8 cap|n:1
40549|br 96523c|e6e2d8|3|4.4|f3|- - -|.6 .6 e6e2d8 cap|n:1
40547|br 8f4b38|e6e2d8|3|4.4|f3|- - -|.6 .6 e6e2d8 cap|n:1
34000|st e9dfc4|b08d66|4|4.4|p4|- - -|.4 .5 e9e4d6 cap|n:1
35269|br 8e4232|3a5a50|4|3.8|a4|- - -|.4 .3 7a3729 dentil|n:1 l:b8a48c
15462|br 83392e|dcd3c3|3|3.6|a1f2|- - -|.5 .6 dcd3c3 cap|n:1 l:dcd3c3
11094|br a08a66|7f6d50|6|3.8|p6|- - -|-|n:1 s:8d7857
28160|tr c4bfb8|a9a49d|3|20|f1|- - -|-|n:1
14959|st d3ccba|5f8f88|3|5|t3|- - -|.5 .3 c6bea9 cap|n:1 l:c6bea9
30895|sn cdb78e|dccaa6|7|3.6|p7|- - -|.8 .7 bfa97f bracket|n:1 l:dccaa6
43857|br b08a66|5c8a80|8|3.8|p8|- - -|-|n:1 s:5c8a80
24199|br cbb286|a58f68|1|7|p1|- - -|.4 .2 bda57a cap|n:1
23941|st dcd8cf|8a4537|2|5|p2|- - -|.5 .7 e8e5dd cap|n:1 z:0,br,8a4537 z:45,st,dcd8cf
56018|tr b9bdbc|3f66a3|1|6|W1|2f3438 4a4e52 -|.4 .2 d0d3d2 cap|u:4 z:55,tr,3f66a3
47037|br b08c74|8f6f5a|4|4.6|t4|- - -|.3 .2 9d7b65 cap|n:1 s:8f6f5a
37504|br 7a3a30|d6cab4|4|4.2|p4|- - -|.5 .4 d6cab4 dentil|n:1 l:d6cab4 q:d6cab4
37517|br a34c30|5d6670|3|4.4|A1p2|- - -|.6 .6 d9d0bf dentil|n:1 l:b98a6c
16865|tr dcdcd6|8a4436|4|4|p4|- - -|.5 .5 f0efe9 cap|n:1 z:0,br,8a4436 z:40,tr,dcdcd6
55094|br 5a3227|d9c79a|3|4|p3|- - -|.4 .5 3a2620 cap|n:1 z:60,st,d9c79a`;
const WMN = new Map(), WMAIN_OK = 1; for (const l of WMAIN.trim().split('\n')) { const [i, w, t, f, b, win, st, co, more] = l.split('|'), [m, c] = w.split(' '); const X = { z: [] }; for (const q of (more || '').split(' ')) { const k = q[0], v = q.slice(2); if (k === 'z') X.z.push(v.split(',')); else if (k) X[k] = v; } const rows = []; for (const q of win.matchAll(/([a-zA-Z])(\d*)/g)) for (let n = 0; n < (+q[2] || 1); n++) rows.push(q[1]); WMN.set(+i, { m, c, t, f: +f, b: +b, rows, st: st.split(' '), co: co === '-' ? null : co.split(' '), X }); }
function mainUnits(i, L, H) {
  const S = WMN.get(i); if (!S) return null; const X = S.X, par = S.co ? .9 : .5, T = H + par, gh = X.n ? .5 : Math.min(+(X.u || (S.f > 5 ? 5.2 : 4.4)), H * .5), nf = Math.max(1, Math.min(X.n || H > 45 ? 40 : S.rows.length, Math.round((H - gh) / (X.n ? 3.7 : 2.9)))), fh = (H - gh - .3) / nf, n = Math.max(1, Math.round(L / S.b)), bw = L / n, Y = v => hq(v / T * 100), P = v => hq(v / L * 100);
  let o = '', e = ''; const lt = X.l ? ` i=${X.l} h=${X.l}` : '', fr = S.t, park = S.rows[0] === 'x', dk = 'f=3a3d3f', all = (ww) => `${P((bw - ww) / 2)} ${P(L - (bw - ww) / 2)}`, rep = ww => `n${n},${hq(ww / L * 100)}`;
  for (let f = 0; f < nf; f++) {
    const k = S.rows[Math.min(S.rows.length - 1, Math.round(f * (S.rows.length - 1) / Math.max(1, nf - 1)))], a = gh + f * fh, y0 = a + fh * .24, y1 = a + fh * .82;
    if (k === 'x') { o += `p ${P(.3)} ${P(L - .3)} ${Y(a + fh * .38)} ${Y(a + fh * .97)} c=17181a r=.4;`; e += `n ${n + 1} 0 100 ${hq(.5 / L * 100)} ${Y(a)} ${Y(a + fh)} .02 m=${S.m} c=${S.c};`; continue; }
    if (k === 'b') { o += `s ${P(.5)} ${P(L - .5)} ${Y(y0)} ${Y(y1)} g${n * 2}x1 ${dk};`; continue; }
    const ww = k === 'f' || k === 'a' || k === 'r' ? Math.min(1.35, bw * .46) : k === 'p' || k === 'A' ? Math.min(2.3, bw * .64) : k === 't' ? bw * .74 : bw * .84, g = k === 'p' || k === 'A' ? '2x2' : k === 't' ? '3x2' : k === 'W' ? '3x1' : '1x2', ar = k === 'a' ? ' a=.35' : k === 'r' ? ' a=1' : k === 'A' ? ' a=.8' : '';
    o += `w ${all(ww)} ${Y(k === 'W' ? a + fh * .2 : y0)} ${Y(y1)} ${rep(ww)} g${g} f=${k === 'W' ? '3a3d3f' : '4a4c4c'}${lt}${ar};`;
    if (X.s && f) e += `n ${n} ${P((bw - ww) / 2)} ${P(L - (bw - ww) / 2)} ${hq(ww / L * 100)} ${Y(a - fh * .14)} ${Y(a + fh * .17)} .03 c=${X.s};`;
  }
  // street floor: shop windows between piers, a door in every third, a sign band above
  if (X.n) e += `b 0 100 0 ${Y(gh)} .08 c=${S.t};`; else { const pw = Math.min(.7, bw * .16), sw = bw - pw, top = gh - .95; if (park) o += `v ${P(L * .3)} ${P(Math.min(L * .3 + 6, L * .8))} 0 ${Y(gh - .7)} r=1.6 b=1d1e20;`; else for (let j = 0; j < n; j++) { const x = j * bw + pw / 2; if (j % 3 === 1 || n === 1) { const d = Math.min(1.5, sw * .5), z = x + sw / 2 - d / 2; o += `d ${P(z)} ${P(z + d)} 0 ${Y(Math.min(top, 2.9))} ${d > 1.3 ? 2 : ''} tr c=${S.st[0]} f=${S.st[0]};`; if (sw - d > 1.4) o += `s ${P(x + .05)} ${P(z - .12)} ${Y(.5)} ${Y(top)} f=${S.st[0]};s ${P(z + d + .12)} ${P(x + sw - .05)} ${Y(.5)} ${Y(top)} f=${S.st[0]};`; } else o += `s ${P(x)} ${P(x + sw)} ${Y(.5)} ${Y(top)} f=${S.st[0]};`; }
    e += `b 0 100 ${Y(gh - .9)} ${Y(gh - .1)} .1 c=${S.st[0]};b 0 100 ${Y(gh - .1)} ${Y(gh + .12)} .2 c=${S.t};n ${n + 1} 0 100 ${hq(pw / L * 100)} 0 ${Y(gh - .9)} .08 c=${S.st[1]};`; if (S.st[2] && S.st[2] !== '-') for (let j = 0; j < n; j++) e += `aw ${P(j * bw + pw / 2)} ${P(j * bw + pw / 2 + sw)} ${Y(gh - .3)} 1.1 .9 c=${S.st[2]};`; }
  if (S.co) e += `co ${Y(H - +S.co[0] * .6)} ${S.co[0]} ${S.co[1]} c=${S.co[2]} ${S.co[3]};`;
  if (X.q) for (const a of [0, 1]) e += `b ${a ? P(L - .8) : 0} ${a ? 100 : P(.8)} ${Y(gh)} ${Y(H)} .06 c=${X.q};`;
  const z = X.z.map(v => [+v[0], v[1], v[2]]); return [{ w: 1, m: S.m, c: S.c, t: S.t, par, o, e, z: z.length ? z : undefined }];
}

// the hospital, schools and mills stand back from the street, so every open side of theirs is drawn
const wmAll = (i, m) => { const S = WMN.get(i); if (!S || m.l < 6) return false; if (!S.X.n) { const q = wallMid(i, frontOf(i)); return hyp(q.x - m.x, q.z - m.z) < .1; } const x = m.x + m.nx * 1.5, z = m.z + m.nz * 1.5; for (const j of bGrid.at(x, z)) if (j !== i && inBld(j, x, z)) return false; return true; };
