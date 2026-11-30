import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film} from './Film';

function Root() {
  return <Composition id="InteligenciaEmocional" component={Film} durationInFrames={1800} fps={30} width={1080} height={1920}/>;
}

registerRoot(Root);
