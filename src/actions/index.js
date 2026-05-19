import React, { useState } from 'react';

export default () => {
    const [cisLoadingFile, setIsLoadingFile] = useState(0);
    return <button onClick={() => setCount(count + 1)}/>;
};
