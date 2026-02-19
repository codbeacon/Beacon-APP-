module ShopifyServices
    class DiscountCreateService < ShopifyServices::GraphqlService
      attr_reader :shop, :client
  
      #ShopifyServices::DiscountCreateService.call(@shop)
      def initialize(client, shop)
        @client = client
        @shop = shop
      end
  
      def create_discount
        query = @client.parse <<-'GRAPHQL'
        mutation ($basicCodeDiscount: DiscountCodeBasicInput!) {
          discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
            codeDiscountNode {
              codeDiscount {
                ... on DiscountCodeBasic {
                  title
                  codes(first: 10) {
                    nodes {
                      code
                    }
                  }
                  startsAt
                  endsAt
                  customerSelection {
                    ... on DiscountCustomerAll {
                      allCustomers
                    }
                  }
                  customerGets {
                    value {
                      ... on DiscountPercentage {
                        percentage
                      }
                    }
                    items {
                      ... on AllDiscountItems {
                        allItems
                      }
                    }
                  }
                  appliesOncePerCustomer
                }
              }
            }
            userErrors {
              field
              code
              message
            }
          }
        }
        GRAPHQL
  
        variables = {
          "basicCodeDiscount": {
            "title": "20% off all items during the summer of 2022",
            "code": "SUMMER20_1",
            "startsAt": "2024-10-24T00:00:00Z",
            "endsAt": "2024-10-31T00:00:00Z",
            "customerSelection": {
              "all": true
            },
            "customerGets": {
              "value": {
                "discountAmount":  {"amount": 100,"appliesOnEachItem": false}
              },
              "items": {
                "all": true
              }
            },
            "appliesOncePerCustomer": true
          }
        }
        
        resp = @client.query(query, variables: variables)
        resp&.data&.discount_code_basic_create&.code_discount_node
      end
  
     
  
      def call
        calculated_order_id = create_discount
      end
    end
  end