import TrackPlayer, { Event } from 'react-native-track-player';

export const setupTrackPlayer = async () => {
  try {
    await TrackPlayer.setupPlayer({
      waitForBuffer: true,
      autoHandleInterruptions: true
    });

    // Add event listeners
    TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
    TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
    TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.destroy());
    TrackPlayer.addEventListener(Event.RemoteNext, () =>
      TrackPlayer.skipToNext()
    );
    TrackPlayer.addEventListener(Event.RemotePrevious, () =>
      TrackPlayer.skipToPrevious()
    );

    console.log('TrackPlayer setup completed successfully');
  } catch (error) {
    console.error('Error setting up TrackPlayer:', error);
  }
};

export const destroyTrackPlayer = async () => {
  try {
    await TrackPlayer.destroy();
    console.log('TrackPlayer destroyed successfully');
  } catch (error) {
    console.error('Error destroying TrackPlayer:', error);
  }
};

