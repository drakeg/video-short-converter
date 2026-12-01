import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TimelineControls from '@/components/video-editor/TimelineControls';

describe('Studio timeline', () => {
  const callbacks = {
    onSeek: jest.fn(),
    onStartChange: jest.fn(),
    onEndChange: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('exposes readable time values for keyboard and screen-reader controls', () => {
    render(<TimelineControls duration={120} currentTime={17.5} startTime={10} endTime={35} {...callbacks} />);
    expect(screen.getByRole('slider', { name: 'Playhead' })).toHaveAttribute('aria-valuetext', '00:17.5');
    expect(screen.getByRole('slider', { name: 'Trim start' })).toHaveAttribute('aria-valuetext', '00:10.0');
    expect(screen.getByRole('slider', { name: 'Trim end' })).toHaveAttribute('aria-valuetext', '00:35.0');
  });

  it('rolls over rounded time without displaying an impossible 60 seconds', () => {
    render(<TimelineControls duration={120} currentTime={59.96} startTime={59.94} endTime={60} {...callbacks} />);
    expect(screen.getByRole('slider', { name: 'Playhead' })).toHaveAttribute('aria-valuetext', '01:00.0');
    expect(screen.getByRole('slider', { name: 'Trim start' })).toHaveAttribute('aria-valuetext', '00:59.9');
    expect(screen.getByText('01:00.0 / 02:00.0')).toBeInTheDocument();
  });

  it('preserves seek and trim callbacks', () => {
    render(<TimelineControls duration={120} currentTime={17.5} startTime={10} endTime={35} {...callbacks} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Playhead' }), { target: { value: '20' } });
    fireEvent.change(screen.getByRole('slider', { name: 'Trim start' }), { target: { value: '15' } });
    fireEvent.change(screen.getByRole('slider', { name: 'Trim end' }), { target: { value: '40' } });
    expect(callbacks.onSeek).toHaveBeenCalledWith(20);
    expect(callbacks.onStartChange).toHaveBeenCalledWith(15);
    expect(callbacks.onEndChange).toHaveBeenCalledWith(40);
  });

  it('retains constrained trim handles at the selection boundary', () => {
    render(<TimelineControls duration={60} currentTime={10} startTime={10} endTime={20} {...callbacks} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Trim start' }), { target: { value: '30' } });
    fireEvent.change(screen.getByRole('slider', { name: 'Trim end' }), { target: { value: '5' } });
    expect(callbacks.onStartChange).toHaveBeenCalledWith(19.95);
    expect(callbacks.onEndChange).toHaveBeenCalledWith(10.05);
  });
});
