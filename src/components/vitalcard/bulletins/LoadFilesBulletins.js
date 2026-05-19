/**
 * Created by Edwin Leon on 08/6/2021
 * Propouse: funcionalidad migrada carga de boletines
 */
import React, { Component, useEffect, useState } from 'react';
import LinearProgress from '@material-ui/core/LinearProgress';
import {
    Box, Typography, Button, ListItem, withStyles,
    Card, CardContent,
} from '@material-ui/core';

import { makeStyles } from '@material-ui/core/styles';

import { VITAL_CARD_LAOD_BULLETINS } from '../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    inline: {
        display: 'inline',
    },
    menuIcon: {
        minWidth: '33px',
    },
    paddingRightZero: {
        paddingRight: 0,
    },
}));

const BorderLinearProgress = withStyles((theme) => ({
    root: {
        height: 15,
        borderRadius: 5,
    },
    colorPrimary: {
        backgroundColor: '#EEEEEE',
    },
    bar: {
        borderRadius: 5,
        backgroundColor: '#1a90ff',
    },
}))(LinearProgress);

export const LoadFilesBulletins = (props) => {
    const classes = useStyles(props);
    const [selectedFiles, setSelectedFiles] = useState(undefined);
    const [currentFile, setCurrentFile] = useState(undefined);
    const [progress, setProgress] = useState(0);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [fileInfos, setFileInfos] = useState([]);

    // const selectFile = () => { selectFile.bind(this); };
    const upload = () => { upload.bind(this); };

    const selectFile = (event) => {
        setSelectedFiles(event.target.files);
    };

    return <>
        <Card>
            <CardContent>
                <div className="mg20">
                    {currentFile && (
                        <Box className="mb25" display="flex" alignItems="center">
                            <Box width="100%" mr={1}>
                                <BorderLinearProgress variant="determinate" value={progress} />
                            </Box>
                            <Box minWidth={35}>
                                <Typography variant="body2" color="textSecondary">{`${progress}%`}</Typography>
                            </Box>
                        </Box>)
                    }

                    <label htmlFor="btn-upload">
                        <input
                            id="btn-upload"
                            name="btn-upload"
                            style={{ display: 'none' }}
                            type="file"
                            onChange={selectFile} />
                        <Button
                            className="btn-choose"
                            variant="outlined"
                            component="span" >
                            Choose Files
                        </Button>
                    </label>
                    <div className="file-name">
                        {selectedFiles && selectedFiles.length > 0 ? selectedFiles[0].name : null}
                    </div>
                    <Button
                        className="btn-upload"
                        color="primary"
                        variant="contained"
                        component="span"
                        disabled={!selectedFiles}
                        onClick={upload}>
                        Upload
                    </Button>

                    <Typography variant="subtitle2" className={`upload-message ${isError ? 'error' : ''}`}>
                        {message}
                    </Typography>

                    <Typography variant="h6" className="list-header">
                        List of Files
                    </Typography>
                    <ul className="list-group">
                        {fileInfos
                        && fileInfos.map((file, index) => (
                            <ListItem
                                divider
                                key={index}>
                                <a href={file.url}>{file.name}</a>
                            </ListItem>
                        ))}
                    </ul>
                </div >
            </CardContent>
        </Card>
    </>;
};

export default LoadFilesBulletins;
