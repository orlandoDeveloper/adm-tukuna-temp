import React from 'react';
import { SelectInput, useQuery } from 'react-admin';
import PropTypes from 'prop-types';

const ComboSelect = (props) => {
    const { componentLabel } = props;
    const { componentCallback } = props;
    const { filter } = props;
    const { reference } = props;
    const { optionText } = props;
    const { fullWidth } = props;
    const { allowEmpty } = props;
    const { resettable } = props;
    const { sort } = props;
    const { page } = props;
    const { perPage } = props;
    const { isRequired } = props;

    const {
        data,
    } = useQuery({
        type: 'getList',
        resource: reference,
        payload: {
            pagination: {
                page,
                perPage,
            },
            sort,
            filter,
        },
    });
    return (
        <SelectInput
            label={componentLabel}
            optionText={optionText}
            allowEmpty={allowEmpty}
            fullWidth={fullWidth}
            isRequired={isRequired}
            source={optionText}
            choices={data}
            resettable={resettable}
            InputLabelProps={{ shrink: true }}
            onChange={(e) => {
                componentCallback({
                    id: reference,
                    record: {
                        id: e.target?.value ?? null,
                    },
                });
            }}
        />
    );
};

ComboSelect.propTypes = {
    componentLabel: PropTypes.string.isRequired,
    reference: PropTypes.string.isRequired,
    optionText: PropTypes.string.isRequired,
    isRequired: PropTypes.bool,
    filter: PropTypes.object,
    componentCallback: PropTypes.func.isRequired,
    allowEmpty: PropTypes.bool.isRequired,
    fullWidth: PropTypes.bool,
    resettable: PropTypes.bool,
    page: PropTypes.number,
    perPage: PropTypes.number,
};

ComboSelect.defaultProps = {
    fullWidth: true,
    isRequired: false,
    resettable: false,
    filter: {},
    sort: {
        field: 'id',
        order: 'ASC',
    },
    page: 1,
    perPage: 100,
};
export default ComboSelect;
