import { Audio } from 'expo-av';
import { useCallback } from 'react';

export const useSound = () => {
  const playTickSound = useCallback(async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/tick.mp3')
      );
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate(status => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('Sound play error:', error);
    }   
  }, []);

  return { playTickSound };
};