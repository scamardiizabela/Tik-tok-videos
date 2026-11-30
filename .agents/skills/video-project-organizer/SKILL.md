---
name: video-project-organizer
description: Organize TikTokVideos episodes, editable Remotion code, character rigs, artwork, soundtrack, narration, renders, and reusable assets under a separate project folder. Use when starting, archiving, or locating a video.
---

# Organizar projetos de vídeo

1. Leia o índice em `projects/README.md`. Escolha um slug estável em minúsculas com hífens. Crie a pasta individual apenas uma vez.
2. Guarde roteiro, fontes e revisão em `producao/`. Mantenha os quadros de aprovação na ordem de cena em `referencias/`.
3. Guarde a composição, a linha do tempo e os rigs em `src/`. Coloque fundos, áudio e elementos carregados no render em `public/`.
4. Registre o fluxo completo de abrir, verificar e renderizar no README do episódio. Inclua as versões de dependências e o lockfile.
5. Compile e renderize a partir da pasta do projeto. Use `git status` para confirmar que os caminhos pertencem ao episódio. Mantenha cache, temporários, chaves e URLs assinadas fora do Git.
6. Inclua gravações e imagens originais somente quando a autorização de uso cobrir o repositório. Conserve arquivos de projetos anteriores e os históricos de versão.
7. Atualize o índice após a validação. Verifique os arquivos na branch remota e teste qualquer link do README.

Inspiração de organização: [File Organizer, ComposioHQ](https://github.com/ComposioHQ/awesome-claude-skills/blob/be2a406907dbc61b73e6827ded415c96139d13a2/file-organizer/SKILL.md). Este procedimento foi escrito para o acervo de vídeos.
