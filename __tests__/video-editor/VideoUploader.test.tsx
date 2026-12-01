import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import VideoUploader from '@/components/video-editor/VideoUploader';

describe('VideoUploader drag-and-drop states', () => {
  it('retains the active drop highlight while crossing nested elements', () => {
    const onFileSelected = jest.fn();
    const { container } = render(<VideoUploader onFileSelected={onFileSelected} />);
    const zone = container.querySelector('label.studio-upload') as HTMLLabelElement;
    const heading = screen.getByText('Drop your next big moment here.');

    fireEvent.dragEnter(zone);
    expect(zone).toHaveClass('studio-upload-active');
    fireEvent.dragEnter(heading);
    fireEvent.dragLeave(heading);
    expect(zone).toHaveClass('studio-upload-active');
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveClass('studio-upload-active');
    expect(onFileSelected).not.toHaveBeenCalled();
  });

  it('drops a video exactly once, resets highlight, and supports the file picker', () => {
    const onFileSelected = jest.fn();
    const { container } = render(<VideoUploader onFileSelected={onFileSelected} />);
    const zone = container.querySelector('label.studio-upload') as HTMLLabelElement;
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const dropped = new File(['video'], 'one.mp4', { type: 'video/mp4' });
    const picked = new File(['video'], 'two.webm', { type: 'video/webm' });

    fireEvent.dragEnter(zone);
    fireEvent.drop(zone, { dataTransfer: { files: [dropped] } });
    expect(zone).not.toHaveClass('studio-upload-active');
    expect(onFileSelected).toHaveBeenCalledTimes(1);
    expect(onFileSelected).toHaveBeenLastCalledWith(dropped);

    fireEvent.change(fileInput, { target: { files: [picked] } });
    expect(onFileSelected).toHaveBeenCalledTimes(2);
    expect(onFileSelected).toHaveBeenLastCalledWith(picked);
  });

  it('ignores empty drops and leaves its highlight cleared', () => {
    const onFileSelected = jest.fn();
    const { container } = render(<VideoUploader onFileSelected={onFileSelected} />);
    const zone = container.querySelector('label.studio-upload') as HTMLLabelElement;
    fireEvent.dragEnter(zone);
    fireEvent.drop(zone, { dataTransfer: { files: [] } });
    expect(zone).not.toHaveClass('studio-upload-active');
    expect(onFileSelected).not.toHaveBeenCalled();
  });
});
