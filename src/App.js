import React, { useRef, useState, useEffect } from 'react';
import EbmlStructure from './EbmlStructure';
import HexViewer from './HexViewer';
import IdsEditor from './IdsEditor';

const defaultIds = {
    "0x1A45DFA3": "EBML",
    "0x4286": "EBMLVersion",
    "0x42F7": "EBMLReadVersion",
    "0x42F2": "EBMLMaxIDLength",
    "0x42F3": "EBMLMaxSizeLength",
    "0x4282": "DocType",
    "0x4287": "DocTypeVersion",
    "0x4285": "DocTypeReadVersion",
    "0x4281": "DocTypeExtension",
    "0x4283": "DocTypeExtensionName",
    "0x4284": "DocTypeExtensionVersion",
    "0xBF": "CRC-32",
    "0xEC": "Void"
};

const App = () => {
	const [ebmlfile, setEbmlfile] = useState(null);
	const [tab, setTab] = useState({id:"open"});
	const [idnames, setidnames] = useState(defaultIds);

	function setTabHex(blue_st, blue_end, yellow_st, yellow_end) {
		setTab({id:"hex", blue_st, blue_end, yellow_st, yellow_end});
	}
	const fileInputRef = useRef(null);
	const triggerFileInput = () => fileInputRef.current.click();
	useEffect(() => {
		const handler = (ev) => {
			if ((ev.key === "o") && ev.ctrlKey) {
				ev.preventDefault();
				triggerFileInput();
			}
		}
		window.addEventListener('keydown', handler);
		return () => window.removeEventListener('keydown', handler);
	}, []);
	return <React.Fragment>
		<div>
			<input type="file" ref={fileInputRef} className="hidden-file-input" onChange={e => {
				const file = e.target.files[0];
				if (!file) return;
				setEbmlfile(file);
//				setTab({id:"struct"});
				setTab({id:"ids"});
			}} />
			<button onClick={() => fileInputRef.current.click()}>Open EBML File</button>
			{ebmlfile && <React.Fragment>
				<button disabled={tab.id === "struct"} onClick={() => setTab({id:"struct"})}>Structure</button>
				<button disabled={tab.id === "hex"} onClick={() => setTab({id:"hex"})}>Hex</button>
				<button disabled={tab.id === "ids"} onClick={() => setTab({id:"ids"})}>IDs</button>
			</React.Fragment>}
		</div>
		<EbmlStructure file={ebmlfile} tab={tab} showHex={setTabHex} idnames={idnames} />
		<HexViewer file={ebmlfile} tab={tab} />
		<IdsEditor idnames={idnames} setIdNames={setidnames} tab={tab} />
	</React.Fragment>;
};
export default App;
