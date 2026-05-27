Welcome to the Incentive Management REST API reference. This page documents the REST resources available in Incentive Management results entities (SalesOrder, SalesTransaction, Deposit, Incentive, Payment etc, along with expected HTTP response codes and sample requests. Incentive Management REST API can be used to build add-ons for Incentive Management, develop integrations between Incentive Management and other applications, or script interactions with Incentive Management. All REST operations require authentication credentials for an active Incentive Management user and perform the operation in the role of that user. The current API version is v2. The REST API uses JSON as its communication format, and the standard HTTP methods like GET, PUT, POST and DELETE.
  GET :
      The GET endpoints retrieve a single resource or list of resources.
      By default this will return all the resources. For version resources, we can apply startDate and endDate to retrieve the resource with
      specific date range. This endpoint supports other features like pagination, sorting, partial response ('select') and related fields ('expand').

  POST:
      The POST endpoint is used to create resource.
      We need to pass list of objects with required and/or additional (optional) properties.
      For reference properties, we need to pass as object contains either primary value (unique id)
      or list of logical properties.

  PUT:
      The PUT endpoint is used to update resource. We can pass list of objects with either primay property or list of logical properties 
      and the additional properties to update. For reference properties,
      we can pass as object contains either primary value (unique id) or list of logical properties.

  DELETE:
      The DELETE endpoint delete the resource. To delete multiple resources, pass list of unique ids as string separated by comma.
Response Codes :
  Across all services some standard codes are used which are detailed in the table below.

    Code      Status                  Description

    200       OK                      Successful operation
    201       Created                 New resource has been created successfully
    204       No Content              Operation was successful, but no data has been returned
    207       Multi-Status            Bulk operation was partially successful. Body has details
    304       Not Modified            Operation was successful, but no data has been modified
    400       Bad Request             There was an error in the request
    401       Unauthorized            User is not authorized to perform the request
    403       Forbidden               User is not authorized to perform the request
    404       Not Found               Requested URI does not match a Commissions endpoint
    412       Precondition Failed     ETag does not match. User is attempting to PUT stale data
    500       Internal Server Error   Unexpected error on the Commissions server
Pagination :
  Some calls listed here support pagination, which are detailed in the individual sections listed here. Where pagination is available,
  the following fields are used:

    Parameter      Default Value    Description

    skip           0                The subset of N elements skip from the Collection and selecting only the remaining elements (starting with Entry N+1)
    top            10               The first N number of element in the collection, where N is an integer greater than or equal to zero.
                                    The maximum allowed is 100
    inlineCount    false            The query option specifies that the response to the request includes a count of the number of elements.
                                    Values allowed: true or false

  For example:
    https://{domain-name}/{serviceName}/tcmp/rest/v2/positions?skip=15&top=5
    Return results from 16 to 20

  When pagination is included in a call the pagination object is included as below. 
  Prev and next are only included if there are previous or next results available.
  Total is the total number of elements available in the results.

   {
     ...
     "prev": "/v2/positions?skip=1&top=1",
     "next": "/v2/positions?skip=3&top=1",
     "total": 2342
   }
Filtering :
  Filtering is determined through the use of the '$filter' query string parameter. The value of this parameter is a expression contains single or
multiple condition. The expression can be defined as,
  - expression := [(] expression [)] | not expression | expression (and | or) expression | simple-expression
      - The order of precedence is: (), not, and, or
  - simple-expression := field op value
  - field := property | property/field (property - the property name of an object)
  - property := the property name of an object
  - op := as Operator (listed below table),
     - For like operations, use
         eq or ne with the wildcard * in the string, such as abc*, *abc, *abc*, a*bc
  - value := null | literal | 'literal' | "literal"
    - null value is valid for operators, eq and ne.
    - 'literal' or "literal" is required to accept special characters like (, ), space, and/or operators, etc.
         Ex: 'this is an example', 'a or b', '(abc)', '1/1/2018 12:30'
    - To escape quotes in a quoted literal
         For 'literal', to escape a single quote, use two single quotes.
             Ex: 'a''bc' is a'bc
    - For "literal", to escape a double quote, use two double quotes.
         Ex: "a""bc" is a"bc
    - To pass value with unit type - pass both number and name of unitType in single/double quotes separated by space.
         Ex: '100000 USD', '10 Percent'

  Logical Operators :

    Operator   Description

    eq         matches exactly (default)
    ne         not equal to
    gt         greater than
    ge         greater than or equal
    lt         less than
    le          less than or equal

  Other Operators :

    Operator   Description

    ()         Precedence grouping
    null       Supported by eq and ne operator.
    like       Supported by eq and ne operator with the wildcard *.
Sorting:
  Sorting is determined through the use of the 'orderBy' query string para meter. The value of this parameter is a comma-separated list of sort keys.
  Sort direction can optionally be appended to each sort key, using the 'asc' and 'desc' character. Defaulty sort order is ascending.

  For example:
    https://{domain-name}/{serviceName}/tcmp/rest/v2/participants?orderBy=lastName,hireDate desc
    Get list of Participant sorted by last name in ascending and hire date in descending order.
Related Fields:
  By default the GET end point will return the ID (seq) of related resources. For example, the position resource returns the ID for title,
  payee, manager, and processingUnit. The underlying lightweight bean has the ability to look up details for related resources.
  The v2 API will provide optional lookup of related fields by using the following parameter:

    Parameter  Value

    expand     {field1},{field2}
Partial Response :
  By default the GET endpoints will return all the information of related resources. If we want to GET only specific information
   of resources then the v2 API will provide option to specify the selected fields by using the following parameter:

    Parameter  Value

    select     {field1},{field2}
Versioning (only support single resource per API) :
  The Commission Rest APIs also support the versioning for effective dated resources, by appending the '/versions' at end of URI Path.
  The version APIs handle only single resource at a time, and support create, update and delete operation on that resource.
   https://{domain-name}/{serviceName}/tcmp/rest/v2/{resource-name}(:{resource-id})/versions

    GET: The GET endpoints retrieve all the versions for the single resource. This endpoint is also support partial response ('select')
    and related fields ('expand'). We can filter the versions for specific date range by providing the startDate and endDate as query parameter.

    POST: The POST endpoints delete all existing versions and create new ones as per request payload.
    If we are updating version within entire range of resource, then we can use PUT, and pass payload for version to update or create.
    The POST endpoint is useful when we are changing entire range of existing record.

    PUT: The PUT endpoints only update the versions which are passed in payload.
    We can also modify existing versions by creating multiple versions from single, or combining the multiple versions into single version.
    This endpoint will not change entire effective range of resource.

    DELETE: The DELETE endpoints delete all the versions valid for given date range (query params - startDate and endDate),
    by extending the previous or next versions. This operation does not impact the entire range of the resource.
    We can also specify how to fill the gaps (from previous or next, only if we delete middle versions) by providing the flag 'fillFromRight',
    or it will always fill gap by previous version.
Note:
  1. In a Json payload, attributes which are empty or null values will be processed and  set. How ever, there are two exceptions.

    - on a create null values will be ignored.
    - on an update, if an empty or null is set for an attribute which has default value it will error out.

  2. For VariableAssignment resource, we do not support the POST or PUT operation directly. However, we can update the VariableAssignment as part of updating the resources like Position.

              Examle:       https://{domain-name}/{serviceName}/tcmp/rest/v2/positions

                Request Type: PUT

                Payload: [
                                {
                                  "ruleElementOwnerSeq": "4785074605532228",
                                      "effectiveStartDate": "1/1/2015",
                                      "effectiveEndDate": "1/1/2200",
                                      "variableAssignments": [
                                        {
                                          "owner": {
                                            "ruleElementOwnerSeq": "4785074605532228",
                                            "effectiveStartDate": "1/1/2015",
                                            "effectiveEndDate": "1/1/2200"
                                          },
                                          "variable": {
                                            "ruleElementSeq": "19703248372468492",
                                            "effectiveStartDate": "1/1/2015",
                                            "effectiveEndDate": "1/1/2200"
                                          },
                                          "assignment": {
                                            "ruleElementSeq": "19421773395757800"
                                          }
                                        }
                                      ]
                                }
                          ]