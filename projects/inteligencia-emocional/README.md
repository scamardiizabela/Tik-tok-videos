# Três erros da inteligência emocional

Episódio vertical de 60 segundos em Tall Tale 3D. Inspirado em *O Poder da Inteligência Emocional*, de Daniel Goleman, Richard Boyatzis e Annie McKee. As situações do sofá e da mensagem são dramatizações originais.

## Abrir e renderizar

Requisitos: Node.js 22 ou superior. O Remotion baixa o Chrome Headless Shell quando necessário.

```bash
npm ci
npm run check
npm run studio
npm run render
```

Composição `InteligenciaEmocional`, 1080 × 1920 px, 30 fps, 60 s. A exportação padrão fica em `renders/tres-erros-inteligencia-emocional.mp4`.

| Pasta | Conteúdo |
|---|---|
| `src/` | Composição Remotion, cenas e poses, rig vetorial reutilizável e legendas por palavra |
| `public/sets/` | Seis cenários sem personagens, preparados para parallax |
| `public/audio/` | Locução editada, trilha original, efeitos originais e mix usado pelo render |
| `referencias/` | Sete quadros aprovados de direção de arte distribuídos na ordem da sequência |
| `producao/` | Texto gravado, arquivo original do ElevenLabs, alinhamento Scribe e revisão de direção |
| `scripts/` | Edição de tempo e síntese reprodutível de áudio |

## Uso dos materiais

A narradora, o interlocutor, o visitante e a caricatura de Goleman compartilham o rig em `src/art.tsx`. A pose, o piscar, a boca, o gesto, a passada e o objeto na mão são controlados por propriedades. Os cenários são artes de fundo, com câmera, iluminação, figuras, elementos próximos e grafismos compostos em planos independentes.

As legendas usam os tempos de palavra registrados pelo ElevenLabs Scribe. A voz brasileira Ana Alice foi gravada no ElevenLabs e editada por bloco para caber no corte de 60 segundos preservando o tom da voz. Para recriar as faixas, use Python 3 com NumPy e FFmpeg:

```bash
python3 scripts/audio.py producao/narracao-original.mp3 producao/alinhamento-elevenlabs.json
```

O texto da locução é o roteiro integral enviado por Iza, registrado em `producao/roteiro.json`. O pensamento “Será que talvez eu reagi mal?” e a fala “Fiquei chateada com a mensagem. O que você quis dizer?” entram como complementos visuais da reflexão e da conversa. A mensagem “Tá bom.” aparece na notificação que exemplifica a diferença entre sentimento e fato.

## Texto para publicação

Quantas vezes você respondeu a uma versão da conversa que só existia na sua cabeça? Três ideias de O Poder da Inteligência Emocional para entender o impulso, a interpretação e o clima que você deixa no ambiente.

#InteligenciaEmocional #DanielGoleman #Autoconhecimento #Comunicacao #Livros
