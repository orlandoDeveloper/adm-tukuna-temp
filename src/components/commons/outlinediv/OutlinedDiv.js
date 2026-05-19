import React from 'react';

import TextField from '@material-ui/core/TextField';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
    outlinedDiv: {
        '&:hover': {
            cursor: 'default',
        },
    },
}));

const InputComponent = ({ inputRef, ...other }) => <div {...other} />;

const OutlinedDiv = ({ children, label }) => {
    const classes = useStyles();

    return <TextField
        variant="outlined"
        className={classes.outlinedDiv}
        label={label}
        multiline
        fullWidth={true}
        InputLabelProps={{ shrink: true }}
        InputProps={{
            inputComponent: InputComponent,
        }}
        inputProps={{ children }}
        style={{ height: '100%' }}
    />;
};
export default OutlinedDiv;
