import React, { useState } from 'react';

const PDFViewer = (props) => {
    const [viewerRef, setViewerRef] = useState();

    return (<div id='viewer' style={{
        width: '100%',
        height: '100%',
    }}>
        Hello world!
    </div>);
};
export default PDFViewer;
