import React, { useState, useRef, useEffect } from 'react';

export default function MusicPlayer() {
    const initialTracks = [
        {
            id: 1,
            title: 'Lo-fi Beat',
            artist: 'Artist A',
            src: '/assets/track1.mp3', 
            duration: 0,
        },
        {
            id: 2,
            title: 'Chill Vibes',
            artist: 'Artist B',
            src: '/assets/track2.mp3',
            duration: 0,
        },
        {
            id: 3,
            title: 'Focus Mode',
            artist: 'Artist C',
            src: '/assets/track3.mp3',
            duration: 0,
        },
    ];

    const [tracks, setTracks] = useState(initialTracks);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.8);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [shuffle, setShuffle] = useState(false);
    const [repeat, setRepeat] = useState(false);
    const [newTrackUrl, setNewTrackUrl] = useState('');

    const audioRef = useRef(null);
    const progressRef = useRef(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const currentTrack = tracks[currentIndex];
        audio.src = currentTrack ? currentTrack.src : '';
        audio.load();

        setProgress(0);
        setDuration(0);

        if (isPlaying) {
            audio
                .play()
                .catch(() => {
                    setIsPlaying(false);
                });
        }
    }, [currentIndex, tracks, isPlaying]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handleTimeUpdate = () => {
            setProgress(audio.currentTime);
        };

        const handleLoadedMetadata = () => {
            setDuration(audio.duration || 0);
        };

        const handleEnded = () => {
            if (repeat) {
                audio.currentTime = 0;
                audio.play();
                return;
            }
            handleNext();
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [repeat, tracks.length, currentIndex]);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            audio
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        }
    };

    const handlePrev = () => {
        const audio = audioRef.current;
        if (audio && progress > 3) {
            audio.currentTime = 0;
            setProgress(0);
            return;
        }

        setCurrentIndex((idx) => (idx - 1 + tracks.length) % tracks.length);
    };

    const handleNext = () => {
        if (shuffle && tracks.length > 1) {
            let nextIndex = currentIndex;
            while (nextIndex === currentIndex) {
                nextIndex = Math.floor(Math.random() * tracks.length);
            }
            setCurrentIndex(nextIndex);
            return;
        }

        setCurrentIndex((idx) => (idx + 1) % tracks.length);
    };

    const formatTime = (timeInSeconds) => {
        if (!timeInSeconds || Number.isNaN(timeInSeconds)) return '0:00';

        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60)
            .toString()
            .padStart(2, '0');

        return `${minutes}:${seconds}`;
    };

    const handleSeek = (event) => {
        const audio = audioRef.current;
        const bar = progressRef.current;
        if (!audio || !bar || !duration) return;

        const rect = bar.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const ratio = clickX / rect.width;

        const newTime = ratio * duration;
        audio.currentTime = newTime;
        setProgress(newTime);
    };

    const handleAddTrack = () => {
        if (!newTrackUrl.trim()) return;

        const id = Date.now();
        const newTrack = {
            id,
            title: `Track ${tracks.length + 1}`,
            artist: 'Unknown artist',
            src: newTrackUrl.trim(),
        };

        setTracks((prev) => [...prev, newTrack]);
        setNewTrackUrl('');
    };

    const handleRemoveTrack = (id) => {
        setTracks((prev) => prev.filter((track) => track.id !== id));
        setCurrentIndex((idx) => {
            const removedIndex = tracks.findIndex((t) => t.id === id);
            if (removedIndex === -1) return idx;
            if (idx > removedIndex) return idx - 1;
            if (idx === removedIndex) return 0;
            return idx;
        });
    };

    const toggleShuffle = () => setShuffle((prev) => !prev);
    const toggleRepeat = () => setRepeat((prev) => !prev);

    const currentTrack = tracks[currentIndex];
    const progressPercent = duration ? `${(progress / duration) * 100}%` : '0%';

    return (
        <div className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">Web Music Player</h2>

            <div className="flex gap-6">
                {/* Left side: main player */}
                <div className="w-2/5">
                    <div className="bg-gray-100 rounded-lg p-4">
                        <div className="h-40 flex items-center justify-center bg-gradient-to-br from-indigo-200 to-pink-200 rounded-lg">
                            <div className="text-center">
                                <div className="text-lg font-medium">
                                    {currentTrack ? currentTrack.title : 'No track'}
                                </div>
                                <div className="text-sm text-gray-600">
                                    {currentTrack ? currentTrack.artist : ''}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4">
                            <div
                                ref={progressRef}
                                onClick={handleSeek}
                                className="h-2 bg-gray-200 rounded-full cursor-pointer relative"
                                title="Seek"
                            >
                                <div
                                    style={{ width: progressPercent }}
                                    className="h-2 bg-indigo-500 rounded-full"
                                />
                            </div>

                            <div className="flex justify-between text-sm text-gray-600 mt-2">
                                <span>{formatTime(progress)}</span>
                                <span>{formatTime(duration)}</span>
                            </div>

                            <div className="mt-3 flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handlePrev}
                                    className="p-2 rounded-full hover:bg-gray-100"
                                >
                                    ⏮
                                </button>

                                <button
                                    type="button"
                                    onClick={togglePlay}
                                    className="px-4 py-2 rounded-full bg-indigo-600 text-white shadow"
                                >
                                    {isPlaying ? 'Pause' : 'Play'}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="p-2 rounded-full hover:bg-gray-100"
                                >
                                    ⏭
                                </button>

                                <div className="ml-auto flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={toggleShuffle}
                                        className={`p-2 rounded ${shuffle ? 'bg-indigo-100' : 'hover:bg-gray-100'}`}
                                        title="Shuffle"
                                    >
                                        🔀
                                    </button>

                                    <button
                                        type="button"
                                        onClick={toggleRepeat}
                                        className={`p-2 rounded ${repeat ? 'bg-indigo-100' : 'hover:bg-gray-100'}`}
                                        title="Repeat"
                                    >
                                        🔁
                                    </button>
                                </div>
                            </div>

                            <div className="mt-3">
                                <label className="text-sm text-gray-600" htmlFor="volume-range">
                                    Volume
                                </label>
                                <input
                                    id="volume-range"
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.01}
                                    value={volume}
                                    onChange={(event) => setVolume(parseFloat(event.target.value))}
                                    className="w-full"
                                    aria-label="Volume"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 bg-gray-50 rounded-lg p-3">
                        <div className="flex gap-2">
                            <input
                                value={newTrackUrl}
                                onChange={(event) => setNewTrackUrl(event.target.value)}
                                placeholder="Paste MP3 URL or /assets/your-track.mp3"
                                className="flex-1 px-3 py-2 border rounded"
                            />

                            <button
                                type="button"
                                onClick={handleAddTrack}
                                className="px-3 py-2 bg-indigo-600 text-white rounded"
                            >
                                Add
                            </button>
                        </div>

                        <p className="text-xs text-gray-500 mt-2">
                            Tip: drop mp3 files into <code>/public/assets</code> and reference them like
                            <code> /assets/song.mp3</code>.
                        </p>
                    </div>
                </div>

                {/* Right side: playlist */}
                <div className="w-3/5">
                    <div className="bg-white rounded-lg p-3 border">
                        <h3 className="font-medium mb-2">Playlist</h3>

                        <ul className="space-y-2 max-h-80 overflow-auto">
                            {tracks.map((track, index) => (
                                <li
                                    key={track.id}
                                    className={`flex items-center justify-between p-2 rounded ${index === currentIndex ? 'bg-indigo-50' : 'hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                                            ♪
                                        </div>

                                        <div>
                                            <div className="font-medium">{track.title}</div>
                                            <div className="text-xs text-gray-500">{track.artist}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentIndex(index)}
                                            className="px-2 py-1 text-sm border rounded"
                                        >
                                            Play
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTrack(track.id)}
                                            className="px-2 py-1 text-sm border rounded"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="mt-4 text-sm text-gray-600">
                        <p>
                            <strong>Features:</strong> play / pause, previous / next, seek by clicking the bar, add
                            tracks by URL, remove tracks, shuffle, repeat, and volume control.
                        </p>
                        <p className="mt-2">
                            You can also hook up keyboard shortcuts (e.g. spacebar for play / pause) if you want to
                            extend it further.
                        </p>
                    </div>
                </div>
            </div>

            {/* Hidden audio element that actually plays the sound */}
            <audio ref={audioRef} preload="metadata" />
        </div>
    );
}
