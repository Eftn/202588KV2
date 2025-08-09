import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import styled from 'styled-components';
import { MicroButton, MicroCard, MicroIconButton, MicroToggle, MicroCheckbox, MicroLoadingButton, MicroBadge, MicroFAB, MicroTooltip, MicroProgress, MicroSkeleton, MicroChip, MicroCounter } from './MicroInteractions';
const DemoContainer = styled.div `
  padding: 2rem;
  display: grid;
  gap: 3rem;
  background: ${props => props.theme.colors.background};
`;
const Section = styled.div `
  display: grid;
  gap: 1.5rem;
`;
const SectionTitle = styled.h2 `
  color: ${props => props.theme.colors.gray900};
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
`;
const Grid = styled.div `
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
`;
const FlexRow = styled.div `
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
`;
const TooltipWrapper = styled.div `
  position: relative;
  display: inline-block;
`;
export const MicroInteractionsDemo = () => {
    const [isToggled, setIsToggled] = useState(false);
    const [isChecked, setIsChecked] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);
    const [progress, setProgress] = useState(65);
    const [counter, setCounter] = useState(0);
    const [chips, setChips] = useState(['React', 'TypeScript', 'Styled Components']);
    const handleLoadingClick = () => {
        setIsLoading(true);
        setTimeout(() => setIsLoading(false), 2000);
    };
    const handleDeleteChip = (index) => {
        setChips(chips.filter((_, i) => i !== index));
    };
    const handleCounterClick = () => {
        setCounter(prev => prev + 1);
    };
    return (_jsxs(DemoContainer, { children: [_jsxs(Section, { children: [_jsx(SectionTitle, { children: "Button Micro-Interactions" }), _jsxs(FlexRow, { children: [_jsx(MicroButton, { variant: "primary", size: "small", children: "Small Button" }), _jsx(MicroButton, { variant: "primary", children: "Primary Button" }), _jsx(MicroButton, { variant: "secondary", children: "Secondary Button" }), _jsx(MicroButton, { variant: "success", children: "Success Button" }), _jsx(MicroButton, { variant: "danger", children: "Danger Button" }), _jsx(MicroButton, { variant: "primary", size: "large", children: "Large Button" }), _jsx(MicroButton, { variant: "primary", disabled: true, children: "Disabled" })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Loading & Icon Buttons" }), _jsxs(FlexRow, { children: [_jsx(MicroLoadingButton, { loading: isLoading, onClick: handleLoadingClick, children: isLoading ? 'Loading...' : 'Click to Load' }), _jsx(MicroIconButton, { size: "small", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" }) }) }), _jsx(MicroIconButton, { children: _jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" }) }) }), _jsx(MicroIconButton, { size: "large", color: "#3b82f6", children: _jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" }) }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Interactive Cards" }), _jsxs(Grid, { children: [_jsxs(MicroCard, { interactive: true, elevation: "low", children: [_jsx("h3", { children: "Low Elevation" }), _jsx("p", { children: "Hover over this card to see the interaction" })] }), _jsxs(MicroCard, { interactive: true, elevation: "medium", children: [_jsx("h3", { children: "Medium Elevation" }), _jsx("p", { children: "This card lifts up on hover with a shadow" })] }), _jsxs(MicroCard, { interactive: true, elevation: "high", children: [_jsx("h3", { children: "High Elevation" }), _jsx("p", { children: "Maximum shadow depth for emphasis" })] }), _jsxs(MicroCard, { elevation: "medium", children: [_jsx("h3", { children: "Non-Interactive" }), _jsx("p", { children: "This card doesn't have hover effects" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Form Controls" }), _jsxs(FlexRow, { children: [_jsxs(MicroToggle, { checked: isToggled, children: [_jsx("input", { type: "checkbox", checked: isToggled, onChange: (e) => setIsToggled(e.target.checked) }), _jsx("span", { className: "slider" })] }), _jsxs(MicroCheckbox, { children: [_jsx("input", { type: "checkbox", checked: isChecked, onChange: (e) => setIsChecked(e.target.checked) }), _jsx("span", { className: "checkmark" }), _jsx("span", { children: "Check me" })] })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Badges & Chips" }), _jsxs(FlexRow, { children: [_jsx(MicroBadge, { color: "primary", children: "Primary" }), _jsx(MicroBadge, { color: "success", pulse: true, children: "Success" }), _jsx(MicroBadge, { color: "warning", children: "Warning" }), _jsx(MicroBadge, { color: "danger", pulse: true, children: "Danger" })] }), _jsxs(FlexRow, { style: { marginTop: '1rem' }, children: [chips.map((chip, index) => (_jsxs(MicroChip, { deletable: true, clickable: true, children: [chip, _jsx("span", { className: "delete-icon", onClick: () => handleDeleteChip(index), children: "\u00D7" })] }, chip))), _jsx(MicroChip, { clickable: true, children: _jsx("span", { onClick: () => setChips([...chips, `New ${chips.length + 1}`]), children: "+ Add Chip" }) })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Progress & Loading" }), _jsxs("div", { style: { width: '100%', maxWidth: '400px' }, children: [_jsx(MicroProgress, { progress: progress }), _jsxs(FlexRow, { style: { marginTop: '1rem' }, children: [_jsx("button", { onClick: () => setProgress(Math.max(0, progress - 10)), children: "-10%" }), _jsxs("span", { children: [progress, "%"] }), _jsx("button", { onClick: () => setProgress(Math.min(100, progress + 10)), children: "+10%" })] })] }), _jsxs(Grid, { style: { marginTop: '2rem' }, children: [_jsx(MicroSkeleton, { variant: "text" }), _jsx(MicroSkeleton, { variant: "text", width: "80%" }), _jsx(MicroSkeleton, { variant: "text", width: "60%" })] }), _jsxs(FlexRow, { style: { marginTop: '1rem' }, children: [_jsx(MicroSkeleton, { variant: "circular" }), _jsx(MicroSkeleton, { variant: "rectangular", width: "200px", height: "100px" })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Tooltips & Counters" }), _jsxs(FlexRow, { children: [_jsxs(TooltipWrapper, { onMouseEnter: () => setShowTooltip(true), onMouseLeave: () => setShowTooltip(false), children: [_jsx(MicroButton, { children: "Hover for Tooltip" }), _jsx(MicroTooltip, { visible: showTooltip, children: "This is a helpful tooltip" })] }), _jsx(MicroCounter, { className: counter > 0 ? 'updating' : '', onClick: handleCounterClick, style: { cursor: 'pointer' }, children: counter }), _jsx("span", { children: "Click the counter!" })] })] }), _jsxs(Section, { children: [_jsx(SectionTitle, { children: "Floating Action Button" }), _jsx("p", { children: "Check the bottom right corner of the screen" })] }), _jsxs(MicroFAB, { extended: true, children: [_jsx("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" }) }), _jsx("span", { children: "Add New" })] })] }));
};
export default MicroInteractionsDemo;
