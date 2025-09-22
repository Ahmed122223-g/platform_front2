import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';
import React from 'react';
import {describe, it, expect} from 'vitest';

describe('Header Component', () => {
    it('renders the default title', () => {
        render(<MemoryRouter><Header /></MemoryRouter>);
        expect(screen.getByText(/منصة التميز/i)).toBeInTheDocument();
    });

    it('renders a custom title when provided', () => {
        render(<MemoryRouter><Header title="صفحة الكورسات" /></MemoryRouter>);
        expect(screen.getByText(/صفحة الكورسات/i)).toBeInTheDocument();
    });
});