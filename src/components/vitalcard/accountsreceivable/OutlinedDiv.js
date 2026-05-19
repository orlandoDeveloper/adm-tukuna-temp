import React from 'react';

import TextField from '@material-ui/core/TextField';

const InputComponent = ({ inputRef, ...other }) => <div {...other} />;
const OutlinedDiv = ({ children, label }) => (
    <TextField
        variant="outlined"
        label={label}
        multiline
        fullWidth={true}
        InputLabelProps={{ shrink: true }}
        InputProps={{
            inputComponent: InputComponent,
        }}
        inputProps={{ children }}
        style={{ height: '100%' }}
    />
);
export default OutlinedDiv;
